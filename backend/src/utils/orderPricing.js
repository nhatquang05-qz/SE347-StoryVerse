const invalid = (error) => { throw { status: 400, error }; };

function calculateOrderTotal(subtotal, voucher = null, now = new Date()) {
	if (!Number.isFinite(subtotal) || subtotal < 0 || !Number.isSafeInteger(Math.round(subtotal * 100))) {
		invalid('Tổng tiền hàng không hợp lệ.');
	}
	let discount = 0;
	if (voucher) {
		if (!Number(voucher.isActive)) invalid('Mã giảm giá đã bị khóa.');
		if (voucher.startDate && new Date(voucher.startDate) > now) invalid('Mã giảm giá chưa đến đợt áp dụng.');
		if (voucher.endDate && new Date(voucher.endDate) < now) invalid('Mã giảm giá đã hết hạn.');
		if (voucher.usageLimit != null && Number(voucher.usedCount) >= Number(voucher.usageLimit)) invalid('Mã giảm giá đã hết lượt sử dụng.');
		if (subtotal < Number(voucher.minOrderValue || 0)) invalid('Đơn hàng chưa đạt giá trị tối thiểu áp dụng mã.');
		const value = Number(voucher.discountValue);
		if (!Number.isFinite(value) || value < 0 || (voucher.discountType === 'PERCENT' && value > 100)) invalid('Giá trị giảm giá không hợp lệ.');
		discount = voucher.discountType === 'PERCENT' ? subtotal * value / 100 : value;
		if (voucher.discountType === 'PERCENT' && voucher.maxDiscountAmount != null) {
			const cap = Number(voucher.maxDiscountAmount);
			if (!Number.isFinite(cap) || cap < 0) invalid('Mức giảm tối đa không hợp lệ.');
			if (cap > 0) discount = Math.min(discount, cap);
		}
	}
	return Math.round(Math.max(0, subtotal - discount) * 100) / 100;
}
module.exports = { calculateOrderTotal };
