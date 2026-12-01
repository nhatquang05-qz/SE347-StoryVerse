const mysql = require('mysql2/promise');
const dbConfig = require('../config/dbConfig');

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

function validate(data, existing, oldItems = [], now = new Date()) {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);
  if (typeof data.name !== 'string' || !data.name.trim() || data.name.trim().length > 255)
    fail('Tên chương trình phải có từ 1 đến 255 ký tự.');
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start || end <= now)
    fail('Thời gian không hợp lệ: kết thúc phải sau bắt đầu và sau hiện tại.');
  if (existing && (existing.status === 'ENDED' || new Date(existing.endTime) <= now))
    fail('Không thể sửa Flashsale đã dừng hoặc kết thúc.', 409);
  if (existing && new Date(existing.startTime) <= now) {
    if (start.getTime() !== new Date(existing.startTime).getTime())
      fail('Không thể đổi thời gian bắt đầu của đợt đang chạy.');
  } else if (start < now) fail('Thời gian bắt đầu không được ở quá khứ.');
  if (!Array.isArray(data.items) || !data.items.length) fail('Hãy chọn ít nhất một truyện.');
  const ids = new Set();
  for (const item of data.items) {
    if (!Number.isSafeInteger(item.comicId) || item.comicId <= 0 || ids.has(item.comicId))
      fail('Truyện không hợp lệ hoặc bị trùng.');
    ids.add(item.comicId);
    if (!Number.isSafeInteger(item.salePrice) || item.salePrice <= 0)
      fail('Giá sale phải là số nguyên dương.');
    if (!Number.isSafeInteger(item.quantityLimit) || item.quantityLimit < 1 || item.quantityLimit > 2147483647)
      fail('Hạn mức phải là số nguyên dương hợp lệ.');
    const old = oldItems.find(row => row.comicId === item.comicId);
    if (old && item.quantityLimit < old.soldQuantity) fail('Hạn mức không được thấp hơn số đã bán.');
  }
  if (oldItems.some(item => item.soldQuantity > 0 && !ids.has(item.comicId)))
    fail('Không thể bỏ truyện đã có lượt bán.');
  return { name: data.name.trim(), start, end, items: data.items };
}


async function mutate(id, action, data) {
  const connection = await mysql.createConnection(dbConfig);
  let locked = false;
  try {
    const [[lock]] = await connection.execute("SELECT GET_LOCK('storyverse_flash_sale_admin', 10) AS acquired");
    if (Number(lock.acquired) !== 1) fail('Flashsale đang được cập nhật. Vui lòng thử lại.', 409);
    locked = true;
    await connection.beginTransaction();
    let existing;
    let oldItems = [];
    if (id) {
      const [[sale]] = await connection.execute('SELECT * FROM flash_sales WHERE id = ? FOR UPDATE', [id]);
      if (!sale) fail('Không tìm thấy Flashsale.', 404);
      existing = sale;
      [oldItems] = await connection.execute('SELECT * FROM flash_sale_items WHERE flashSaleId = ? FOR UPDATE', [id]);
    }
    if (action === 'stop') {
      await connection.execute("UPDATE flash_sales SET status = 'ENDED' WHERE id = ?", [id]);
    } else if (action === 'delete') {
      if (existing.status === 'ENDED' || new Date(existing.startTime) <= new Date() || oldItems.some(item => item.soldQuantity > 0))
        fail('Chỉ được xóa đợt chưa bắt đầu. Hãy dừng đợt đã tung để giữ lịch sử.', 409);
      await connection.execute('DELETE FROM flash_sale_items WHERE flashSaleId = ?', [id]);
      await connection.execute('DELETE FROM flash_sales WHERE id = ?', [id]);
    } else {
      const { name, start, end, items } = validate(data, existing, oldItems);
      const [overlaps] = await connection.execute(
        "SELECT id FROM flash_sales WHERE status != 'ENDED' AND startTime < ? AND endTime > ? AND id != ? LIMIT 1 FOR UPDATE",
        [end, start, id || 0]);
      if (overlaps.length) fail('Thời gian trùng với một Flashsale khác.', 409);
      for (const item of items) {
        const [[comic]] = await connection.execute('SELECT id, title, price, isDigital, stockQuantity FROM comics WHERE id = ? FOR UPDATE', [item.comicId]);
        if (!comic || Number(comic.isDigital) !== 0) fail('Chỉ được chọn truyện giấy đang tồn tại.');
        if (item.salePrice >= Number(comic.price)) fail('Giá sale phải thấp hơn giá gốc.');
        const old = oldItems.find(row => row.comicId === item.comicId);
        const soldQuantity = old ? Number(old.soldQuantity || 0) : 0;
        const currentStock = Math.max(0, Number(comic.stockQuantity || 0));
        if (soldQuantity === 0 && currentStock <= 0) {
          fail(`Truyện "${comic.title}" đã hết hàng trong kho, không thể thêm vào Flashsale.`);
        }
        const maxAllowedLimit = soldQuantity + currentStock;
        if (item.quantityLimit > maxAllowedLimit) {
          fail(`Hạn mức Flashsale của "${comic.title}" (${item.quantityLimit}) vượt quá tồn kho khả dụng (tối đa ${maxAllowedLimit}: đã bán ${soldQuantity} + còn kho ${currentStock}).`);
        }
      }
      if (!existing) {
        const [result] = await connection.execute("INSERT INTO flash_sales (name, startTime, endTime, status) VALUES (?, ?, ?, 'PENDING')", [name, start, end]);
        id = result.insertId;
      } else {
        await connection.execute('UPDATE flash_sales SET name = ?, startTime = ?, endTime = ? WHERE id = ?', [name, start, end, id]);
      }
      for (const old of oldItems) {
        if (!items.some(item => item.comicId === old.comicId))
          await connection.execute('DELETE FROM flash_sale_items WHERE flashSaleId = ? AND comicId = ?', [id, old.comicId]);
      }
      for (const item of items) {
        if (oldItems.some(old => old.comicId === item.comicId)) {
          await connection.execute('UPDATE flash_sale_items SET salePrice = ?, quantityLimit = ? WHERE flashSaleId = ? AND comicId = ?', [item.salePrice, item.quantityLimit, id, item.comicId]);
        } else {
          await connection.execute('INSERT INTO flash_sale_items (flashSaleId, comicId, salePrice, quantityLimit) VALUES (?, ?, ?, ?)', [id, item.comicId, item.salePrice, item.quantityLimit]);
        }
      }
    }
    await connection.commit();
    return id;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    try {
      if (locked) await connection.execute("SELECT RELEASE_LOCK('storyverse_flash_sale_admin')");
    } finally { await connection.end(); }
  }
}

module.exports = { mutate, validate };
