import React, { useState, useMemo, useEffect, useRef } from 'react';
import { CheckCircle2, MapPin, Phone, PlusCircle } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import '../assets/styles/CheckoutPage.css';
import type { Address } from '../types/userTypes';
import {
	buildStructuredAddress,
	formatSavedAddress,
	getSortedSavedAddresses,
	NEW_ADDRESS_OPTION_ID,
	resolveAddressPhone,
	resolveInitialCheckoutShipping,
	validateNewAddressDraft,
} from '../utils/checkoutAddressUtils';
import {
	calculateCheckoutSubtotal,
	calculateFinalAmount,
	formatVndPrice,
} from '../utils/shoppingUtils';
import {
	isTrustedPaymentUrl,
	sanitizeVietnamPhoneInput,
	validateShippingInfo,
} from '../utils/validationUtils';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const PROVINCES_API_BASE = 'https://provinces.open-api.vn/api';

interface ProvinceOption {
	code: number;
	name: string;
}

interface DistrictOption {
	code: number;
	name: string;
}

interface WardOption {
	code: number;
	name: string;
}

const CheckoutPage: React.FC = () => {
	const { cartItems, clearCart, appliedVoucher, discount } = useCart();

	const { currentUser, token } = useAuth();
	const { showToast } = useToast();
	const navigate = useNavigate();

	const [paymentMethod, setPaymentMethod] = useState<'COD' | 'VNPAY'>('COD');
	const [isProcessing, setIsProcessing] = useState(false);

	const physicalCartItems = useMemo(
		() => cartItems.filter((item) => !item.isDigital),
		[cartItems],
	);

	const realSubtotal = useMemo(() => {
		return calculateCheckoutSubtotal(physicalCartItems);
	}, [physicalCartItems]);

	const finalAmount = calculateFinalAmount(realSubtotal, discount);

	const savedAddresses = useMemo(
		() => getSortedSavedAddresses(currentUser?.addresses),
		[currentUser?.addresses],
	);

	const initialShipping = useMemo(() => resolveInitialCheckoutShipping(currentUser), [currentUser]);

	const [selectedAddressId, setSelectedAddressId] = useState<string>(
		initialShipping.selectedAddressId,
	);
	const [shippingInfo, setShippingInfo] = useState(initialShipping.shippingInfo);
	const lastSyncedUserIdRef = useRef<string | null>(currentUser?.id ?? null);

	const [provinces, setProvinces] = useState<ProvinceOption[]>([]);
	const [districts, setDistricts] = useState<DistrictOption[]>([]);
	const [wards, setWards] = useState<WardOption[]>([]);
	const [selectedProvinceCode, setSelectedProvinceCode] = useState<number | ''>('');
	const [selectedDistrictCode, setSelectedDistrictCode] = useState<number | ''>('');
	const [selectedWardCode, setSelectedWardCode] = useState<number | ''>('');
	const [specificAddress, setSpecificAddress] = useState<string>('');
	const [isLoadingProvinces, setIsLoadingProvinces] = useState(false);
	const [isLoadingDistricts, setIsLoadingDistricts] = useState(false);
	const [isLoadingWards, setIsLoadingWards] = useState(false);
	const [locationLoadError, setLocationLoadError] = useState<string | null>(null);
	const [provinceRetryCount, setProvinceRetryCount] = useState(0);

	useEffect(() => {
		if (!currentUser) return;

		const isNewUserLoaded = lastSyncedUserIdRef.current !== currentUser.id;
		const selectedStillExists =
			selectedAddressId === NEW_ADDRESS_OPTION_ID ||
			savedAddresses.some((addr) => addr.id === selectedAddressId);

		if (isNewUserLoaded) {
			lastSyncedUserIdRef.current = currentUser.id;
			setSelectedAddressId(initialShipping.selectedAddressId);
			setShippingInfo(initialShipping.shippingInfo);
			return;
		}

		if (!selectedStillExists) {
			setSelectedAddressId(initialShipping.selectedAddressId);
			setShippingInfo((prev) => ({
				...prev,
				phone: initialShipping.shippingInfo.phone || prev.phone,
				address: initialShipping.shippingInfo.address,
			}));
		}
	}, [currentUser, initialShipping, savedAddresses, selectedAddressId]);

	const isNewAddressMode =
		savedAddresses.length === 0 || selectedAddressId === NEW_ADDRESS_OPTION_ID;

	useEffect(() => {
		if (!isNewAddressMode || provinces.length > 0) return;

		let cancelled = false;
		const fetchProvinces = async () => {
			setIsLoadingProvinces(true);
			setLocationLoadError(null);
			try {
				const response = await fetch(`${PROVINCES_API_BASE}/?depth=1`);
				if (!response.ok) {
					throw new Error('Không thể tải danh sách Tỉnh/Thành phố.');
				}
				const data: ProvinceOption[] = await response.json();
				if (!cancelled) {
					setProvinces(Array.isArray(data) ? data : []);
				}
			} catch (error) {
				console.error('Error fetching provinces:', error);
				if (!cancelled) {
					setLocationLoadError(
						'Không thể tải danh sách Tỉnh/Thành phố. Vui lòng thử lại.',
					);
				}
			} finally {
				if (!cancelled) {
					setIsLoadingProvinces(false);
				}
			}
		};

		fetchProvinces();
		return () => {
			cancelled = true;
		};
	}, [isNewAddressMode, provinces.length, provinceRetryCount]);

	useEffect(() => {
		if (!selectedProvinceCode) {
			setDistricts([]);
			setWards([]);
			return;
		}

		let cancelled = false;
		const fetchDistricts = async () => {
			setIsLoadingDistricts(true);
			setLocationLoadError(null);
			try {
				const response = await fetch(
					`${PROVINCES_API_BASE}/p/${selectedProvinceCode}?depth=2`,
				);
				if (!response.ok) {
					throw new Error('Không thể tải danh sách Quận/Huyện.');
				}
				const data: { districts?: DistrictOption[] } = await response.json();
				if (!cancelled) {
					setDistricts(Array.isArray(data.districts) ? data.districts : []);
				}
			} catch (error) {
				console.error('Error fetching districts:', error);
				if (!cancelled) {
					setDistricts([]);
					setLocationLoadError('Không thể tải danh sách Quận/Huyện. Vui lòng thử lại.');
				}
			} finally {
				if (!cancelled) {
					setIsLoadingDistricts(false);
				}
			}
		};

		fetchDistricts();
		return () => {
			cancelled = true;
		};
	}, [selectedProvinceCode]);

	useEffect(() => {
		if (!selectedDistrictCode) {
			setWards([]);
			return;
		}

		let cancelled = false;
		const fetchWards = async () => {
			setIsLoadingWards(true);
			setLocationLoadError(null);
			try {
				const response = await fetch(
					`${PROVINCES_API_BASE}/d/${selectedDistrictCode}?depth=2`,
				);
				if (!response.ok) {
					throw new Error('Không thể tải danh sách Phường/Xã.');
				}
				const data: { wards?: WardOption[] } = await response.json();
				if (!cancelled) {
					setWards(Array.isArray(data.wards) ? data.wards : []);
				}
			} catch (error) {
				console.error('Error fetching wards:', error);
				if (!cancelled) {
					setWards([]);
					setLocationLoadError('Không thể tải danh sách Phường/Xã. Vui lòng thử lại.');
				}
			} finally {
				if (!cancelled) {
					setIsLoadingWards(false);
				}
			}
		};

		fetchWards();
		return () => {
			cancelled = true;
		};
	}, [selectedDistrictCode]);

	const newAddressDraft = useMemo(() => {
		const city = provinces.find((p) => p.code === Number(selectedProvinceCode))?.name || '';
		const district = districts.find((d) => d.code === Number(selectedDistrictCode))?.name || '';
		const ward = wards.find((w) => w.code === Number(selectedWardCode))?.name || '';
		return {
			specificAddress,
			ward,
			district,
			city,
		};
	}, [
		provinces,
		districts,
		wards,
		selectedProvinceCode,
		selectedDistrictCode,
		selectedWardCode,
		specificAddress,
	]);

	const structuredNewAddress = useMemo(
		() => buildStructuredAddress(newAddressDraft),
		[newAddressDraft],
	);

	useEffect(() => {
		if (!isNewAddressMode) return;
		setShippingInfo((prev) =>
			prev.address === structuredNewAddress
				? prev
				: { ...prev, address: structuredNewAddress },
		);
	}, [isNewAddressMode, structuredNewAddress]);

	const handleSelectSavedAddress = (addr: Address) => {
		setSelectedAddressId(addr.id);
		const resolvedPhone = resolveAddressPhone(addr, currentUser?.phone);
		setShippingInfo((prev) => ({
			...prev,
			phone: resolvedPhone || prev.phone,
			address: formatSavedAddress(addr),
		}));
	};

	const handleSelectNewAddress = () => {
		setSelectedAddressId(NEW_ADDRESS_OPTION_ID);
		setShippingInfo((prev) => ({
			...prev,
			address: structuredNewAddress,
		}));
	};

	const formatPrice = formatVndPrice;

	const handlePlaceOrder = async () => {
		if (physicalCartItems.length === 0) {
			showToast('Giỏ hàng trống', 'warning');
			return;
		}
		if (isNewAddressMode) {
			const newAddressError = validateNewAddressDraft(newAddressDraft);
			if (newAddressError) {
				showToast(newAddressError, 'warning');
				return;
			}
		}
		const shippingError = validateShippingInfo(shippingInfo);
		if (shippingError) {
			showToast(shippingError, 'warning');
			return;
		}
		setIsProcessing(true);

		try {
			if (!token) {
				showToast('Vui lòng đăng nhập để đặt hàng', 'error');
				setIsProcessing(false);
				return;
			}

			const createOrderResponse = await fetch(`${API_URL}/orders`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					fullName: shippingInfo.fullName,
					phone: shippingInfo.phone,
					address: shippingInfo.address,
					totalAmount: finalAmount,
					paymentMethod: paymentMethod,
					items: physicalCartItems,
					voucherCode: appliedVoucher ? appliedVoucher.code : null,
				}),
			});

			const orderResult = await createOrderResponse.json();

			if (!createOrderResponse.ok) {
				throw new Error(orderResult.message || 'Lỗi tạo đơn hàng');
			}

			const realOrderId = orderResult.orderId;

			if (paymentMethod === 'COD') {
				clearCart();
				showToast('Đặt hàng thành công!', 'success');
				navigate(`/order-success/${realOrderId}`);
			} else if (paymentMethod === 'VNPAY') {
				const response = await fetch(`${API_URL}/payment/create_payment_url`, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						Authorization: `Bearer ${token}`,
					},
					body: JSON.stringify({
						paymentType: 'PURCHASE',
						amount: finalAmount,
						orderReference: realOrderId,
					}),
				});

				const data = await response.json();

				if (response.ok && data.paymentUrl && isTrustedPaymentUrl(data.paymentUrl)) {
					window.location.href = data.paymentUrl;
				} else {
					const failureReason =
						response.ok && data.paymentUrl
							? 'Đường dẫn thanh toán không hợp lệ.'
							: data.message || 'Lỗi khởi tạo cổng thanh toán VNPAY';
					// Giải phóng tồn kho đã giữ chỗ nếu không khởi tạo được cổng thanh toán VNPAY
					await fetch(`${API_URL}/orders/${realOrderId}/cancel-payment`, {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json',
							Authorization: `Bearer ${token}`,
						},
						body: JSON.stringify({
							reason: failureReason,
						}),
					}).catch(() => {});
					throw new Error(failureReason);
				}
			}
		} catch (error: any) {
			console.error('Checkout Error:', error);
			showToast(error.message || 'Đặt hàng thất bại', 'error');
			setIsProcessing(false);
		}
	};

	if (physicalCartItems.length === 0) {
		return (
			<div className="checkout-container empty-cart-container">
				<h2 className="empty-cart-text">Giỏ hàng của bạn đang trống</h2>
				<Link to="/" className="continue-shopping-btn">
					Mua sắm ngay
				</Link>
			</div>
		);
	}

	return (
		<div className="checkout-container">
			<h1 className="checkout-title">Hoàn tất đơn hàng</h1>
			<p className="checkout-subtitle">
				Kiểm tra thông tin nhận hàng và chọn phương thức thanh toán phù hợp.
			</p>

			<div className="checkout-grid">
				<div className="checkout-left">
					<div className="checkout-card">
						<h3>Thông tin giao hàng</h3>

						<div className="form-group">
							<label className="form-label">Họ tên người nhận</label>
							<input
								type="text"
								className="form-input"
								placeholder="Nhập họ và tên"
								value={shippingInfo.fullName}
								onChange={(e) =>
									setShippingInfo({ ...shippingInfo, fullName: e.target.value })
								}
							/>
						</div>

						<div className="form-group">
							<label className="form-label" htmlFor="checkout-phone">
								Số điện thoại
							</label>
							<input
								id="checkout-phone"
								type="tel"
								inputMode="numeric"
								required
								maxLength={10}
								autoComplete="tel-national"
								className="form-input"
								placeholder="Nhập số điện thoại liên hệ"
								value={shippingInfo.phone}
								onChange={(e) =>
									setShippingInfo({
										...shippingInfo,
										phone: sanitizeVietnamPhoneInput(e.target.value),
									})
								}
							/>
						</div>

						<div className="form-group">
							<div className="checkout-address-label-row">
								<label className="form-label" htmlFor="checkout-new-address">
									Địa chỉ nhận hàng
								</label>
								<Link to="/addresses" className="checkout-manage-address-link">
									Quản lý sổ địa chỉ
								</Link>
							</div>

							{savedAddresses.length > 0 && (
								<div
									className="checkout-address-list"
									role="radiogroup"
									aria-label="Chọn địa chỉ giao hàng"
								>
									{savedAddresses.map((addr) => {
										const isSelected = selectedAddressId === addr.id;
										const formattedAddr = formatSavedAddress(addr);
										const addrPhone = resolveAddressPhone(
											addr,
											currentUser?.phone,
										);

										return (
											<label
												key={addr.id}
												className={`checkout-address-option ${isSelected ? 'selected' : ''}`}
											>
												<input
													type="radio"
													name="shippingAddressOption"
													className="checkout-address-radio"
													checked={isSelected}
													onChange={() => handleSelectSavedAddress(addr)}
												/>
												<div className="checkout-address-content">
													<div className="checkout-address-header">
														{addr.isDefault ? (
															<span className="checkout-address-badge is-default">
																<CheckCircle2 size={13} /> Địa chỉ
																mặc định
															</span>
														) : (
															<span className="checkout-address-badge">
																<MapPin size={13} /> Địa chỉ đã lưu
															</span>
														)}
														{addrPhone && (
															<span className="checkout-address-phone">
																<Phone size={12} /> {addrPhone}
															</span>
														)}
													</div>
													<p className="checkout-address-text">
														{formattedAddr}
													</p>
												</div>
											</label>
										);
									})}

									<label
										className={`checkout-address-option checkout-address-option-new ${isNewAddressMode ? 'selected' : ''}`}
									>
										<input
											type="radio"
											name="shippingAddressOption"
											className="checkout-address-radio"
											checked={isNewAddressMode}
											onChange={handleSelectNewAddress}
										/>
										<div className="checkout-address-content">
											<div className="checkout-address-header">
												<span className="checkout-address-new-title">
													<PlusCircle size={15} /> Nhập địa chỉ mới
												</span>
											</div>
											<p className="checkout-address-new-hint">
												Điền một địa chỉ giao hàng khác cho đơn hàng này
											</p>
										</div>
									</label>
								</div>
							)}

							{isNewAddressMode && (
								<div className="checkout-new-address-panel">
									{locationLoadError && (
										<div className="checkout-location-error">
											<span>{locationLoadError}</span>
											<button
												type="button"
												className="checkout-retry-btn"
												onClick={() =>
													setProvinceRetryCount((prev) => prev + 1)
												}
											>
												Thử lại
											</button>
										</div>
									)}

									<div className="checkout-new-address-grid">
										<div className="checkout-sub-field">
											<label
												className="checkout-sub-label"
												htmlFor="checkout-city"
											>
												Tỉnh/Thành phố *
											</label>
											<select
												id="checkout-city"
												className="form-input checkout-select"
												value={selectedProvinceCode}
												onChange={(e) => {
													const nextProvince = e.target.value
														? Number(e.target.value)
														: '';
													setSelectedProvinceCode(nextProvince);
													setSelectedDistrictCode('');
													setSelectedWardCode('');
												}}
												disabled={isLoadingProvinces}
												required
											>
												<option value="">
													{isLoadingProvinces
														? 'Đang tải Tỉnh/Thành phố...'
														: '-- Chọn Tỉnh/Thành phố --'}
												</option>
												{provinces.map((p) => (
													<option key={p.code} value={p.code}>
														{p.name}
													</option>
												))}
											</select>
										</div>

										<div className="checkout-sub-field">
											<label
												className="checkout-sub-label"
												htmlFor="checkout-district"
											>
												Quận/Huyện *
											</label>
											<select
												id="checkout-district"
												className="form-input checkout-select"
												value={selectedDistrictCode}
												onChange={(e) => {
													const nextDistrict = e.target.value
														? Number(e.target.value)
														: '';
													setSelectedDistrictCode(nextDistrict);
													setSelectedWardCode('');
												}}
												disabled={
													!selectedProvinceCode || isLoadingDistricts
												}
												required
											>
												<option value="">
													{isLoadingDistricts
														? 'Đang tải Quận/Huyện...'
														: '-- Chọn Quận/Huyện --'}
												</option>
												{districts.map((d) => (
													<option key={d.code} value={d.code}>
														{d.name}
													</option>
												))}
											</select>
										</div>

										<div className="checkout-sub-field">
											<label
												className="checkout-sub-label"
												htmlFor="checkout-ward"
											>
												Phường/Xã *
											</label>
											<select
												id="checkout-ward"
												className="form-input checkout-select"
												value={selectedWardCode}
												onChange={(e) =>
													setSelectedWardCode(
														e.target.value
															? Number(e.target.value)
															: '',
													)
												}
												disabled={!selectedDistrictCode || isLoadingWards}
												required
											>
												<option value="">
													{isLoadingWards
														? 'Đang tải Phường/Xã...'
														: '-- Chọn Phường/Xã --'}
												</option>
												{wards.map((w) => (
													<option key={w.code} value={w.code}>
														{w.name}
													</option>
												))}
											</select>
										</div>

										<div className="checkout-sub-field">
											<label
												className="checkout-sub-label"
												htmlFor="checkout-new-address"
											>
												Số nhà, tên đường *
											</label>
											<input
												id="checkout-new-address"
												type="text"
												className="form-input"
												placeholder="Ví dụ: 123 Đường Lê Lợi"
												value={specificAddress}
												onChange={(e) => setSpecificAddress(e.target.value)}
												required
											/>
										</div>
									</div>

									{structuredNewAddress && (
										<p className="checkout-address-preview">
											<strong>Địa chỉ giao hàng:</strong>{' '}
											{structuredNewAddress}
										</p>
									)}
								</div>
							)}
						</div>
					</div>

					<div className="checkout-card">
						<h3>Phương thức thanh toán</h3>
						<div className="payment-methods">
							<div
								className={`payment-option ${paymentMethod === 'COD' ? 'selected' : ''}`}
								onClick={() => setPaymentMethod('COD')}
							>
								<input
									type="radio"
									className="payment-radio"
									checked={paymentMethod === 'COD'}
									readOnly
								/>
								<div className="payment-info">
									<strong>Thanh toán khi nhận hàng (COD)</strong>
									<p>Thanh toán bằng tiền mặt khi shipper giao hàng</p>
								</div>
							</div>

							<div
								className={`payment-option ${paymentMethod === 'VNPAY' ? 'selected' : ''}`}
								onClick={() => setPaymentMethod('VNPAY')}
							>
								<input
									type="radio"
									className="payment-radio"
									checked={paymentMethod === 'VNPAY'}
									readOnly
								/>
								<div className="payment-info">
									<strong>
										Thanh toán qua VNPAY
										<span className="recommend-badge">Khuyên dùng</span>
									</strong>
									<p>Quét mã QR, ví điện tử VNPAY hoặc thẻ ngân hàng</p>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="checkout-right">
					<div className="checkout-card order-summary-container">
						<h3>Đơn hàng ({physicalCartItems.length} sản phẩm)</h3>

						<div className="summary-list">
							{physicalCartItems.map((item: any) => {
								let priceDetail;
								const rowTotal = item.finalTotal ?? item.price * item.quantity;

								if (item.isMixedSale && item.priceBreakdown) {
									const { saleQty, salePrice, normalQty, normalPrice } =
										item.priceBreakdown;
									priceDetail = (
										<div className="checkout-mixed-price">
											<div className="mixed-row text-red">
												{formatPrice(salePrice)} x{saleQty}
											</div>
											<div className="mixed-row">
												{formatPrice(normalPrice)} x{normalQty}
											</div>
										</div>
									);
								} else if (item.isFlashSale) {
									priceDetail = (
										<div className="checkout-price-single">
											<span className="text-red font-bold">
												{formatPrice(item.price)}
											</span>
											{item.originalPrice && (
												<span className="text-strike">
													{formatPrice(item.originalPrice)}
												</span>
											)}
											<span className="qty-badge">x{item.quantity}</span>
										</div>
									);
								} else {
									priceDetail = (
										<div className="checkout-price-single">
											<span>{formatPrice(item.price)}</span>
											<span className="qty-badge">x{item.quantity}</span>
										</div>
									);
								}

								return (
									<div key={item.id} className="summary-item">
										<div className="item-info-col">
											<div className="item-name">{item.title}</div>
											{priceDetail}
										</div>
										<div className="item-total-col">
											{formatPrice(rowTotal)}
										</div>
									</div>
								);
							})}
						</div>

						<div className="summary-pricing">
							<div className="pricing-row">
								<span>Tạm tính</span>
								<span>{formatPrice(realSubtotal)}</span>
							</div>

							{appliedVoucher && (
								<div className="pricing-row discount-row">
									<span>Voucher ({appliedVoucher.code})</span>
									<span>- {formatPrice(discount)}</span>
								</div>
							)}

							<div className="pricing-row">
								<span>Phí vận chuyển</span>
								<span>Miễn phí</span>
							</div>

							<div className="total-row">
								<span>Tổng cộng</span>
								<span className="pricing-value">{formatPrice(finalAmount)}</span>
							</div>
						</div>

						<button
							className="checkout-btn"
							onClick={handlePlaceOrder}
							disabled={isProcessing}
						>
							{isProcessing
								? 'Đang xử lý...'
								: paymentMethod === 'VNPAY'
									? 'Thanh Toán VNPAY'
									: 'Đặt Hàng'}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CheckoutPage;
