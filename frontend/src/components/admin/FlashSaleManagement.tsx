import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { FaPlus, FaTrash, FaSearch } from 'react-icons/fa';
import { useToast } from '../../contexts/ToastContext';
import ConfirmModal from '../popups/ConfirmModal';
import { fetchComicCatalog } from '../../utils/comicCatalog';
import type { ComicSummary } from '../../types/comicTypes';
import '../../assets/styles/FlashSaleManagement.css';

import { getApiBaseUrl } from '../../utils/apiConfig';

const API = getApiBaseUrl();
const config = () => ({
	headers: { Authorization: `Bearer ${localStorage.getItem('storyverse_token')}` },
});
interface Item {
	comicId: number;
	salePrice: number;
	quantityLimit: number;
	soldQuantity?: number;
	stockQuantity?: number;
	title?: string;
	originalPrice?: number;
}
interface Sale {
	id: number;
	name: string;
	startTime: string;
	endTime: string;
	status: string;
	items?: Item[];
}
const money = (value: number) => Number(value).toLocaleString('vi-VN') + ' đ';
const normalize = (value: string) =>
	value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'D')
		.toLowerCase();
const statusOf = (sale: Sale) =>
	sale.status === 'ENDED' || new Date(sale.endTime).getTime() <= Date.now()
		? 'ENDED'
		: new Date(sale.startTime).getTime() > Date.now()
			? 'PENDING'
			: 'ACTIVE';
const localDate = (value: string) => {
	const date = new Date(value);
	return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
};
const errorMessage = (error: unknown) =>
	axios.isAxiosError(error)
		? error.response?.data?.message || 'Không thể kết nối máy chủ.'
		: 'Có lỗi xảy ra. Vui lòng thử lại.';

export default function FlashSaleManagement() {
	const { showToast } = useToast();
	const [sales, setSales] = useState<Sale[]>([]);
	const [comics, setComics] = useState<ComicSummary[]>([]);
	const [catalogState, setCatalogState] = useState('loading');
	const [listLoading, setListLoading] = useState(true);
	const [open, setOpen] = useState(false);
	const [editing, setEditing] = useState<Sale | null>(null);
	const [name, setName] = useState('');
	const [start, setStart] = useState('');
	const [end, setEnd] = useState('');
	const [items, setItems] = useState<Item[]>([]);
	const [query, setQuery] = useState('');
	const [genre, setGenre] = useState('');
	const [page, setPage] = useState(1);
	const [busy, setBusy] = useState(false);
	const [expanded, setExpanded] = useState<number | null>(null);
	const [confirmation, setConfirmation] = useState<{
		sale: Sale;
		action: 'stop' | 'delete';
	} | null>(null);

	const fetchSales = useCallback(async () => {
		setListLoading(true);
		try {
			setSales((await axios.get(`${API}/flash-sales`, config())).data);
			setExpanded(null);
		} catch (error) {
			showToast(errorMessage(error), 'error');
		} finally {
			setListLoading(false);
		}
	}, [showToast]);
	const fetchComics = useCallback(async () => {
		setCatalogState('loading');
		try {
			setComics((await fetchComicCatalog(API)).filter((c) => !c.isDigital && c.price > 0));
			setCatalogState('ready');
		} catch {
			setCatalogState('error');
		}
	}, []);
	useEffect(() => {
		void fetchSales();
		void fetchComics();
	}, [fetchSales, fetchComics]);
	const reset = () => {
		setEditing(null);
		setName('');
		setStart('');
		setEnd('');
		setItems([]);
		setQuery('');
		setGenre('');
		setPage(1);
	};
	const loadDetails = async (sale: Sale, edit = false) => {
		if (busy) return;
		if (!edit && expanded === sale.id) {
			setExpanded(null);
			return;
		}
		setBusy(true);
		try {
			const detail: Sale = (await axios.get(`${API}/flash-sales/${sale.id}`, config())).data;
			if (edit) {
				if (statusOf(detail) === 'ENDED') {
					showToast('Đợt này đã kết thúc, không thể sửa.', 'warning');
					return;
				}
				setEditing(detail);
				setName(detail.name);
				setStart(localDate(detail.startTime));
				setEnd(localDate(detail.endTime));
				setItems(
					(detail.items || []).map((item) => ({
						...item,
						salePrice: Number(item.salePrice),
						quantityLimit: Number(item.quantityLimit),
						stockQuantity:
							item.stockQuantity !== undefined ? Number(item.stockQuantity) : undefined,
					})),
				);
				setQuery('');
				setGenre('');
				setPage(1);
				setOpen(true);
			} else {
				setSales((previous) => previous.map((s) => (s.id === sale.id ? detail : s)));
				setExpanded(sale.id);
			}
		} catch (error) {
			showToast(errorMessage(error), 'error');
		} finally {
			setBusy(false);
		}
	};
	const getItemStock = (item: Item) => {
		const fromCatalog = comics.find((c) => c.id === item.comicId)?.stockQuantity;
		if (fromCatalog !== undefined) return Math.max(0, Number(fromCatalog));
		if (item.stockQuantity !== undefined) return Math.max(0, Number(item.stockQuantity));
		return 0;
	};
	const add = (comic: ComicSummary) => {
		const stock = Math.max(0, Number(comic.stockQuantity ?? 0));
		if (stock <= 0) {
			showToast(`Truyện "${comic.title}" đã hết hàng trong kho.`, 'warning');
			return;
		}
		setItems((previous) =>
			previous.some((i) => i.comicId === comic.id)
				? previous
				: [
						...previous,
						{
							comicId: comic.id,
							title: comic.title,
							originalPrice: comic.price,
							stockQuantity: stock,
							salePrice: Math.max(1, Math.floor(comic.price * 0.8)),
							quantityLimit: Math.min(10, stock),
						},
					],
		);
	};
	const update = (id: number, field: 'salePrice' | 'quantityLimit', value: number) =>
		setItems((previous) =>
			previous.map((item) => (item.comicId === id ? { ...item, [field]: value } : item)),
		);
	const submit = async (event: React.FormEvent) => {
		event.preventDefault();
		if (busy) return;
		if (!name.trim() || !items.length) {
			showToast('Nhập tên chương trình và chọn ít nhất một truyện.', 'warning');
			return;
		}
		if (new Date(end) <= new Date(start) || new Date(end).getTime() <= Date.now()) {
			showToast('Thời gian kết thúc phải sau bắt đầu và sau hiện tại.', 'warning');
			return;
		}
		for (const item of items) {
			const comic = comics.find((c) => c.id === item.comicId);
			const original = comic?.price ?? Number(item.originalPrice);
			const stock = getItemStock(item);
			const sold = item.soldQuantity || 0;
			const maxAllowedLimit = sold + stock;
			if (sold === 0 && stock <= 0) {
				showToast(
					`Truyện "${comic?.title || item.title}" đã hết hàng trong kho, vui lòng bỏ khỏi Flashsale.`,
					'warning',
				);
				return;
			}
			if (
				!Number.isInteger(item.salePrice) ||
				item.salePrice <= 0 ||
				item.salePrice >= original ||
				!Number.isInteger(item.quantityLimit) ||
				item.quantityLimit < Math.max(1, sold)
			) {
				showToast(
					'Kiểm tra giá sale và hạn mức: giá phải thấp hơn giá gốc, hạn mức không thấp hơn số đã bán.',
					'warning',
				);
				return;
			}
			if (item.quantityLimit > maxAllowedLimit) {
				showToast(
					`Hạn mức của "${comic?.title || item.title}" (${item.quantityLimit}) vượt quá tồn kho khả dụng (tối đa ${maxAllowedLimit}: đã bán ${sold} + còn kho ${stock}).`,
					'warning',
				);
				return;
			}
		}
		setBusy(true);
		try {
			const payload = {
				name: name.trim(),
				startTime:
					editing && statusOf(editing) === 'ACTIVE'
						? editing.startTime
						: new Date(start).toISOString(),
				endTime: new Date(end).toISOString(),
				items: items.map(({ comicId, salePrice, quantityLimit }) => ({
					comicId,
					salePrice,
					quantityLimit,
				})),
			};
			if (editing) await axios.put(`${API}/flash-sales/${editing.id}`, payload, config());
			else await axios.post(`${API}/flash-sales`, payload, config());
			showToast(editing ? 'Đã cập nhật Flashsale.' : 'Đã tạo Flashsale.', 'success');
			setOpen(false);
			reset();
			await fetchSales();
		} catch (error) {
			showToast(errorMessage(error), 'error');
		} finally {
			setBusy(false);
		}
	};
	const confirm = async () => {
		if (!confirmation || busy) return;
		const { sale, action } = confirmation;
		setBusy(true);
		try {
			if (action === 'stop')
				await axios.patch(`${API}/flash-sales/${sale.id}/stop`, {}, config());
			else await axios.delete(`${API}/flash-sales/${sale.id}`, config());
			if (editing?.id === sale.id) {
				setOpen(false);
				reset();
			}
			showToast(action === 'stop' ? 'Đã dừng Flashsale.' : 'Đã xóa Flashsale.', 'success');
			await fetchSales();
		} catch (error) {
			showToast(errorMessage(error), 'error');
		} finally {
			setBusy(false);
			setConfirmation(null);
		}
	};
	const filtered = comics.filter(
		(c) =>
			normalize(`${c.title} ${c.author || ''} ${c.id}`).includes(normalize(query.trim())) &&
			(!genre || c.genres?.some((g) => g.name === genre)),
	);
	const pages = Math.max(1, Math.ceil(filtered.length / 12));
	const visible = filtered.slice((page - 1) * 12, page * 12);
	const activeEdit = editing && statusOf(editing) === 'ACTIVE';
	return (
		<div className="fsmgmt-container">
			<div className="fsmgmt-header">
				<h2>Quản lý Flashsale</h2>
				<button
					disabled={busy}
					className="fsmgmt-btn-create"
					onClick={() => {
						reset();
						setOpen(true);
					}}
				>
					<FaPlus /> Tạo đợt mới
				</button>
			</div>
			{open && (
				<section className="fsmgmt-form-panel">
					<div className="fsmgmt-header">
						<h3>{editing ? `Chỉnh sửa #${editing.id}` : 'Thiết lập Flashsale'}</h3>
						<button type="button" disabled={busy} onClick={() => setOpen(false)}>
							Hủy chỉnh sửa
						</button>
					</div>
					<p className="fsmgmt-note">
						Chỉ áp dụng cho truyện giấy. Không cho phép trùng lịch. Đợt đã dừng hoặc kết
						thúc chỉ được xem lịch sử.
					</p>
					{activeEdit && (
						<p className="fsmgmt-note">
							Đợt đang chạy: giữ nguyên thời gian bắt đầu và số đã bán. Giá mới áp
							dụng cho lượt mua tiếp theo. Không thể bỏ truyện đã bán.
						</p>
					)}
					<form onSubmit={submit}>
						<fieldset disabled={busy} className="fsmgmt-fieldset">
							<label className="fsmgmt-form-label">
								Tên chương trình
								<input
									className="fsmgmt-form-input"
									required
									maxLength={255}
									value={name}
									onChange={(e) => setName(e.target.value)}
								/>
							</label>
							<div className="fsmgmt-form-row">
								<label className="fsmgmt-form-label">
									Bắt đầu
									<input
										type="datetime-local"
										step="1"
										className="fsmgmt-form-input"
										required
										disabled={!!activeEdit}
										value={start}
										onChange={(e) => setStart(e.target.value)}
									/>
								</label>
								<label className="fsmgmt-form-label">
									Kết thúc
									<input
										type="datetime-local"
										step="1"
										className="fsmgmt-form-input"
										required
										value={end}
										onChange={(e) => setEnd(e.target.value)}
									/>
								</label>
							</div>
							<h4>
								Chọn truyện giấy{' '}
								<span className="fsmgmt-count">Đã chọn {items.length}</span>
							</h4>
							<div className="fsmgmt-form-row">
								<div className="fsmgmt-search-box">
									<FaSearch className="fsmgmt-search-icon" />
									<input
										aria-label="Tìm truyện"
										placeholder="Tên truyện, tác giả hoặc mã truyện…"
										className="fsmgmt-search-input"
										value={query}
										onChange={(e) => {
											setQuery(e.target.value);
											setPage(1);
										}}
									/>
								</div>
								<select
									aria-label="Thể loại"
									className="fsmgmt-form-input"
									value={genre}
									onChange={(e) => {
										setGenre(e.target.value);
										setPage(1);
									}}
								>
									<option value="">Tất cả thể loại</option>
									{[
										...new Set(
											comics.flatMap(
												(c) => c.genres?.map((g) => g.name) || [],
											),
										),
									]
										.sort()
										.map((g) => (
											<option key={g}>{g}</option>
										))}
								</select>
							</div>
							{catalogState === 'loading' ? (
								<p role="status">Đang tải danh sách truyện…</p>
							) : catalogState === 'error' ? (
								<p role="alert">
									Không tải được truyện.{' '}
									<button type="button" onClick={fetchComics}>
										Thử lại
									</button>
								</p>
							) : (
								<>
									<div className="fsmgmt-catalog">
										{visible.map((comic) => {
											const selected = items.some(
												(i) => i.comicId === comic.id,
											);
											const stock = Math.max(
												0,
												Number(comic.stockQuantity ?? 0),
											);
											const outOfStock = stock <= 0;
											return (
												<button
													type="button"
													key={comic.id}
													className={`fsmgmt-comic ${selected ? 'selected' : ''}`}
													disabled={selected || outOfStock}
													onClick={() => add(comic)}
												>
													{comic.coverImageUrl && (
														<img
															src={comic.coverImageUrl}
															alt=""
															loading="lazy"
														/>
													)}
													<span>
														<strong>{comic.title}</strong>
														<small>
															{comic.author || 'Chưa rõ tác giả'} · #
															{comic.id}
														</small>
														<span>
															{money(comic.price)} · Kho: {stock} cuốn
														</span>
														<small>
															{selected
																? '✓ Đã chọn'
																: outOfStock
																	? 'Hết hàng trong kho'
																	: '+ Thêm vào Flashsale'}
														</small>
													</span>
												</button>
											);
										})}
									</div>
									{!filtered.length && <p>Không tìm thấy truyện phù hợp.</p>}
									<div className="fsmgmt-pagination">
										<span>{filtered.length} truyện</span>
										<button
											type="button"
											disabled={page <= 1}
											onClick={() => setPage(page - 1)}
										>
											Trước
										</button>
										<span>
											{page} / {pages}
										</span>
										<button
											type="button"
											disabled={page >= pages}
											onClick={() => setPage(page + 1)}
										>
											Sau
										</button>
									</div>
								</>
							)}
							<div className="fsmgmt-selected-items">
								<h4>Truyện tham gia ({items.length})</h4>
								{!items.length && (
									<p>
										Chọn truyện ở danh sách phía trên để thiết lập giá và hạn
										mức.
									</p>
								)}
								<div className="fsmgmt-items-list">
									{items.map((item) => {
										const comic = comics.find((c) => c.id === item.comicId);
										const original = comic?.price ?? Number(item.originalPrice);
										const stock = getItemStock(item);
										const sold = item.soldQuantity || 0;
										const maxAllowedLimit = sold + stock;
										const discount =
											original > 0
												? Number(
														(
															(1 - item.salePrice / original) *
															100
														).toFixed(2),
													)
												: 0;
										return (
											<div className="fsmgmt-item-row" key={item.comicId}>
												<div className="fsmgmt-item-info">
													{comic?.title || item.title}
													<small>
														Giá gốc: {money(original)} · Tồn kho:{' '}
														{stock} cuốn · Đã bán: {sold} (Tối đa:{' '}
														{maxAllowedLimit})
													</small>
												</div>
												<label className="fsmgmt-item-input-group">
													Giảm (%)
													<input
														type="number"
														min="0"
														max="100"
														step="0.01"
														required
														className="fsmgmt-input-sm"
														value={discount}
														onChange={(e) =>
															update(
																item.comicId,
																'salePrice',
																Math.round(
																	original *
																		(1 -
																			Number(e.target.value) /
																				100),
																),
															)
														}
													/>
												</label>
												<label className="fsmgmt-item-input-group">
													Giá sale (đ)
													<input
														type="number"
														min="1"
														max={Math.ceil(original) - 1}
														step="1"
														required
														className="fsmgmt-input-sm"
														value={item.salePrice}
														onChange={(e) =>
															update(
																item.comicId,
																'salePrice',
																Number(e.target.value),
															)
														}
													/>
												</label>
												<label className="fsmgmt-item-input-group">
													Hạn mức tổng (tối đa {maxAllowedLimit})
													<input
														type="number"
														min={Math.max(1, sold)}
														max={Math.max(1, maxAllowedLimit)}
														step="1"
														required
														className="fsmgmt-input-sm"
														value={item.quantityLimit}
														onChange={(e) =>
															update(
																item.comicId,
																'quantityLimit',
																Number(e.target.value),
															)
														}
													/>
												</label>
												<button
													type="button"
													className="fsmgmt-btn-remove"
													disabled={(item.soldQuantity || 0) > 0}
													title={
														(item.soldQuantity || 0) > 0
															? 'Không thể bỏ truyện đã bán'
															: 'Bỏ truyện'
													}
													aria-label={`Bỏ ${item.title}`}
													onClick={() =>
														setItems(
															items.filter(
																(i) => i.comicId !== item.comicId,
															),
														)
													}
												>
													<FaTrash />
												</button>
											</div>
										);
									})}
								</div>
								<p className="fsmgmt-note">
									Giá được làm tròn đến đồng; % hiển thị làm tròn 2 chữ số. Hạn
									mức tổng bao gồm số đã bán và không được vượt quá (số đã bán +
									tồn kho hiện tại).
								</p>
							</div>
							<button
								type="submit"
								className="fsmgmt-btn-submit"
								disabled={busy || !items.length}
							>
								{busy ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Tạo Flashsale'}
							</button>
						</fieldset>
					</form>
				</section>
			)}
			{listLoading && <p role="status">Đang tải Flashsale…</p>}
			{!listLoading && !sales.length && <p>Chưa có chương trình Flashsale.</p>}
			<div className="fsmgmt-list-grid">
				{sales.map((sale) => {
					const status = statusOf(sale);
					return (
						<article
							key={sale.id}
							className={`fsmgmt-sale-card ${expanded === sale.id ? 'expanded' : ''}`}
						>
							<div className="fsmgmt-sale-header">
								<div className="fsmgmt-sale-info-main">
									<h3 className="fsmgmt-sale-name">{sale.name}</h3>
									<p className="fsmgmt-sale-time">
										{new Date(sale.startTime).toLocaleString('vi-VN')} –{' '}
										{new Date(sale.endTime).toLocaleString('vi-VN')}
									</p>
									<span className={`fsmgmt-status-badge ${status.toLowerCase()}`}>
										{status === 'PENDING'
											? 'Sắp diễn ra'
											: status === 'ACTIVE'
												? 'Đang diễn ra'
												: 'Đã dừng / kết thúc'}
									</span>
								</div>
							</div>
							<div className="fsmgmt-sale-actions">
								<button disabled={busy} onClick={() => loadDetails(sale)}>
									{expanded === sale.id ? 'Thu gọn' : 'Chi tiết'}
								</button>
								{status !== 'ENDED' && (
									<>
										<button
											disabled={busy}
											onClick={() => loadDetails(sale, true)}
										>
											Chỉnh sửa
										</button>
										<button
											disabled={busy}
											onClick={() =>
												setConfirmation({ sale, action: 'stop' })
											}
										>
											Dừng
										</button>
									</>
								)}
								{status === 'PENDING' && (
									<button
										disabled={busy}
										onClick={() => setConfirmation({ sale, action: 'delete' })}
									>
										Xóa
									</button>
								)}
							</div>
							{expanded === sale.id && (
								<div className="fsmgmt-sale-details">
									<table className="fsmgmt-details-table">
										<thead>
											<tr>
												<th>Truyện</th>
												<th>Giá gốc</th>
												<th>Giá sale</th>
												<th>Đã bán / hạn mức</th>
												<th>Tồn kho</th>
											</tr>
										</thead>
										<tbody>
											{sale.items?.map((item) => (
												<tr key={item.comicId}>
													<td>{item.title}</td>
													<td>{money(Number(item.originalPrice))}</td>
													<td>{money(item.salePrice)}</td>
													<td>
														{item.soldQuantity || 0} /{' '}
														{item.quantityLimit}
													</td>
													<td>
														{item.stockQuantity !== undefined
															? `${item.stockQuantity} cuốn`
															: '—'}
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							)}
						</article>
					);
				})}
			</div>
			<ConfirmModal
				isOpen={!!confirmation}
				title={confirmation?.action === 'stop' ? 'Dừng Flashsale?' : 'Xóa Flashsale?'}
				message={
					confirmation?.action === 'stop'
						? 'Ưu đãi sẽ ngừng áp dụng. Lịch sử được giữ lại và không thể mở lại đợt này.'
						: 'Đợt chưa bắt đầu sẽ bị xóa vĩnh viễn.'
				}
				confirmText="Xác nhận"
				cancelText="Hủy"
				isDestructive
				onConfirm={confirm}
				onClose={() => setConfirmation(null)}
			/>
		</div>
	);
}
