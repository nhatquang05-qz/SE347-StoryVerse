import React, { useState, useEffect } from 'react';
import {
	CheckCircle2,
	Loader2,
	MapPin,
	Pencil,
	Plus,
	Save,
	Star,
	Trash2,
	X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import '../assets/styles/ProfilePage.css';
import '../assets/styles/AddressManagementPage.css';
import type { Address } from '../types/userTypes';

interface Province {
	code: number;
	name: string;
}

interface District {
	code: number;
	name: string;
	province_code: number;
}

interface Ward {
	code: number;
	name: string;
	district_code: number;
}

interface AddressFormProps {
	initialData?: Address | null;
	onSave: (address: Address) => void;
	onCancel: () => void;
	isSaving: boolean;
}

const AddressForm: React.FC<AddressFormProps> = ({ initialData, onSave, onCancel, isSaving }) => {
	const { showToast } = useToast();
	const [provinces, setProvinces] = useState<Province[]>([]);
	const [districts, setDistricts] = useState<District[]>([]);
	const [wards, setWards] = useState<Ward[]>([]);
	const [selectedProvinceCode, setSelectedProvinceCode] = useState<number | ''>('');
	const [selectedDistrictCode, setSelectedDistrictCode] = useState<number | ''>('');
	const [selectedWardCode, setSelectedWardCode] = useState<number | ''>('');
	const [specificAddress, setSpecificAddress] = useState('');

	useEffect(() => {
		const fetchProvinces = async () => {
			try {
				const response = await fetch('https://provinces.open-api.vn/api/?depth=1');
				const data: Province[] = await response.json();
				setProvinces(data);

				if (initialData) {
					const foundProvince = data.find((p) => p.name === initialData.city);
					if (foundProvince) {
						setSelectedProvinceCode(foundProvince.code);
					}
					setSpecificAddress(initialData.specificAddress);
				} else {
					setSelectedProvinceCode('');
					setSelectedDistrictCode('');
					setSelectedWardCode('');
					setSpecificAddress('');
				}
			} catch (error) {
				console.error('Error fetching provinces:', error);
			}
		};
		fetchProvinces();
	}, [initialData]);

	useEffect(() => {
		if (selectedProvinceCode) {
			const fetchDistricts = async () => {
				try {
					const response = await fetch(
						`https://provinces.open-api.vn/api/p/${selectedProvinceCode}?depth=2`,
					);
					const data = await response.json();
					setDistricts(data.districts || []);

					if (initialData) {
						const currentProvinceName = provinces.find(
							(p) => p.code === selectedProvinceCode,
						)?.name;
						if (currentProvinceName === initialData.city) {
							const foundDistrict = (data.districts || []).find(
								(d: District) => d.name === initialData.district,
							);
							if (foundDistrict) setSelectedDistrictCode(foundDistrict.code);
						} else {
							setSelectedDistrictCode('');
						}
					} else {
						setSelectedDistrictCode('');
					}
				} catch (error) {
					console.error('Error fetching districts:', error);
				}
			};
			fetchDistricts();
		} else {
			setDistricts([]);
			setWards([]);
		}
	}, [selectedProvinceCode, initialData, provinces]);

	useEffect(() => {
		if (selectedDistrictCode) {
			const fetchWards = async () => {
				try {
					const response = await fetch(
						`https://provinces.open-api.vn/api/d/${selectedDistrictCode}?depth=2`,
					);
					const data = await response.json();
					setWards(data.wards || []);

					if (initialData) {
						const currentDistrictName = districts.find(
							(d) => d.code === selectedDistrictCode,
						)?.name;
						if (currentDistrictName === initialData.district) {
							const foundWard = (data.wards || []).find(
								(w: Ward) => w.name === initialData.ward,
							);
							if (foundWard) setSelectedWardCode(foundWard.code);
						} else {
							setSelectedWardCode('');
						}
					} else {
						setSelectedWardCode('');
					}
				} catch (error) {
					console.error('Error fetching wards:', error);
				}
			};
			fetchWards();
		} else {
			setWards([]);
		}
	}, [selectedDistrictCode, initialData, districts]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		const provinceName =
			provinces.find((p) => p.code === Number(selectedProvinceCode))?.name || '';
		const districtName =
			districts.find((d) => d.code === Number(selectedDistrictCode))?.name || '';
		const wardName = wards.find((w) => w.code === Number(selectedWardCode))?.name || '';

		if (!specificAddress.trim() || !provinceName || !districtName || !wardName) {
			showToast('Vui lòng điền đầy đủ thông tin địa chỉ.', 'warning');
			return;
		}

		const addressToSave: Address = {
			id: initialData ? initialData.id : '',
			isDefault: initialData ? initialData.isDefault : false,
			specificAddress: specificAddress.trim(),
			ward: wardName,
			district: districtName,
			city: provinceName,
		};

		onSave(addressToSave);
	};

	return (
		<div className="address-form-panel">
			<div className="address-form-header">
				<h4>{initialData ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ mới'}</h4>
				<button
					type="button"
					className="address-form-close"
					onClick={onCancel}
					disabled={isSaving}
					aria-label="Đóng biểu mẫu địa chỉ"
				>
					<X size={16} />
				</button>
			</div>
			<form onSubmit={handleSubmit} className="address-form-content">
				<div className="address-form-grid">
					<div className="form-group">
						<label htmlFor="address-city">Tỉnh/Thành phố</label>
						<select
							id="address-city"
							name="city"
							value={selectedProvinceCode}
							onChange={(e) => {
								setSelectedProvinceCode(e.target.value ? Number(e.target.value) : '');
								setSelectedDistrictCode('');
								setSelectedWardCode('');
							}}
							required
							className="address-select"
						>
							<option value="">-- Chọn Tỉnh/Thành phố --</option>
							{provinces.map((p) => (
								<option key={p.code} value={p.code}>
									{p.name}
								</option>
							))}
						</select>
					</div>

					<div className="form-group">
						<label htmlFor="address-district">Quận/Huyện</label>
						<select
							id="address-district"
							name="district"
							value={selectedDistrictCode}
							onChange={(e) =>
								setSelectedDistrictCode(e.target.value ? Number(e.target.value) : '')
							}
							required
							disabled={!selectedProvinceCode}
							className="address-select"
						>
							<option value="">-- Chọn Quận/Huyện --</option>
							{districts.map((d) => (
								<option key={d.code} value={d.code}>
									{d.name}
								</option>
							))}
						</select>
					</div>

					<div className="form-group">
						<label htmlFor="address-ward">Phường/Xã</label>
						<select
							id="address-ward"
							name="ward"
							value={selectedWardCode}
							onChange={(e) =>
								setSelectedWardCode(e.target.value ? Number(e.target.value) : '')
							}
							required
							disabled={!selectedDistrictCode}
							className="address-select"
						>
							<option value="">-- Chọn Phường/Xã --</option>
							{wards.map((w) => (
								<option key={w.code} value={w.code}>
									{w.name}
								</option>
							))}
						</select>
					</div>

					<div className="form-group">
						<label htmlFor="address-specific">Đường/Số nhà</label>
						<input
							id="address-specific"
							type="text"
							name="specificAddress"
							value={specificAddress}
							onChange={(e) => setSpecificAddress(e.target.value)}
							required
							placeholder="Ví dụ: 123 Đường ABC"
						/>
					</div>
				</div>

				<div className="profile-actions address-form-actions">
					<button
						type="submit"
						className="save-btn profile-btn-inline"
						disabled={isSaving}
					>
						{isSaving ? (
							<Loader2 size={15} className="profile-spin" />
						) : (
							<Save size={15} />
						)}
						{isSaving ? 'Đang lưu...' : 'Lưu địa chỉ'}
					</button>
					<button
						type="button"
						className="cancel-btn profile-btn-inline"
						onClick={onCancel}
						disabled={isSaving}
					>
						<X size={15} /> Hủy
					</button>
				</div>
			</form>
		</div>
	);
};

interface AddressManagementPageProps {
	embedded?: boolean;
}

const AddressManagementPage: React.FC<AddressManagementPageProps> = ({ embedded = false }) => {
	const { currentUser, updateAddresses } = useAuth();
	const { showToast } = useToast();
	const [addresses, setAddresses] = useState<Address[]>([]);
	const [isFormOpen, setIsFormOpen] = useState(false);
	const [editingAddress, setEditingAddress] = useState<Address | null>(null);
	const [isSaving, setIsSaving] = useState(false);

	useEffect(() => {
		if (currentUser && currentUser.addresses) {
			setAddresses(currentUser.addresses);
		}
	}, [currentUser]);

	const handleSaveListToBackend = async (updatedAddresses: Address[]) => {
		setIsSaving(true);
		try {
			await updateAddresses(updatedAddresses);
			setAddresses(updatedAddresses);
			setIsFormOpen(false);
			setEditingAddress(null);

			showToast('Cập nhật địa chỉ thành công!', 'success');
		} catch (error) {
			console.error(error);
			showToast('Cập nhật địa chỉ thất bại.', 'error');
		} finally {
			setIsSaving(false);
		}
	};

	const handleSaveAddress = (addrData: Address) => {
		let updatedList = [...addresses];

		if (addrData.id) {
			updatedList = updatedList.map((addr) => (addr.id === addrData.id ? addrData : addr));
		} else {
			const newAddress: Address = {
				...addrData,
				id: Date.now().toString(),
				isDefault: addresses.length === 0,
			};
			updatedList.push(newAddress);

			if (addresses.length === 0) {
				updatedList[0].isDefault = true;
			}
		}

		updatedList.sort((a, b) => (a.isDefault === b.isDefault ? 0 : a.isDefault ? -1 : 1));

		handleSaveListToBackend(updatedList);
	};

	const handleSetDefault = (id: string) => {
		const updated = addresses.map((addr) => ({
			...addr,
			isDefault: addr.id === id,
		}));
		updated.sort((a, b) => (a.isDefault === b.isDefault ? 0 : a.isDefault ? -1 : 1));
		handleSaveListToBackend(updated);
	};

	const handleRemoveAddress = (id: string) => {
		if (addresses.length === 1) {
			showToast('Không thể xóa địa chỉ cuối cùng.', 'warning');
			return;
		}
		if (!window.confirm('Bạn có chắc chắn muốn xóa địa chỉ này?')) return;

		const removedIsDefault = addresses.find((a) => a.id === id)?.isDefault;
		const updated = addresses.filter((addr) => addr.id !== id);

		if (removedIsDefault && updated.length > 0) {
			updated[0] = { ...updated[0], isDefault: true };
		}

		handleSaveListToBackend(updated);
	};

	const handleEditClick = (addr: Address) => {
		setEditingAddress(addr);
		setIsFormOpen(true);
	};

	const handleAddNewClick = () => {
		setEditingAddress(null);
		setIsFormOpen(true);
	};

	const handleCancelForm = () => {
		setIsFormOpen(false);
		setEditingAddress(null);
	};

	if (!currentUser) {
		return (
			<div className="profile-page-not-logged">
				<h2>Bạn cần đăng nhập để quản lý địa chỉ.</h2>
			</div>
		);
	}

	const content = (
		<div className="profile-info-card address-section-card">
			<div className="profile-card-heading">
				<div className="profile-card-heading-left">
					<span className="profile-card-icon">
						<MapPin size={19} />
					</span>
					<div>
						<h3>Sổ Địa Chỉ Giao Hàng</h3>
						<p className="profile-card-desc">
							Quản lý địa chỉ nhận hàng và chọn địa chỉ mặc định khi đặt truyện giấy.
						</p>
					</div>
				</div>

				{!isFormOpen && (
					<button
						type="button"
						className="add-address-btn"
						onClick={handleAddNewClick}
						disabled={isSaving}
					>
						<Plus size={15} /> Thêm địa chỉ mới
					</button>
				)}
			</div>

			{isFormOpen && (
				<AddressForm
					initialData={editingAddress}
					onSave={handleSaveAddress}
					onCancel={handleCancelForm}
					isSaving={isSaving}
				/>
			)}

			{addresses.length > 0 ? (
				<div className="address-list-grid">
					{addresses.map((addr) => (
						<div
							key={addr.id}
							className={`address-item-card ${addr.isDefault ? 'is-default' : ''}`}
						>
							<div className="address-item-top">
								<div className="address-item-badge-row">
									{addr.isDefault ? (
										<span className="address-default-badge">
											<CheckCircle2 size={13} /> Địa chỉ mặc định
										</span>
									) : (
										<span className="address-secondary-badge">
											Địa chỉ khác
										</span>
									)}
								</div>

								<button
									type="button"
									onClick={() => handleEditClick(addr)}
									className="edit-address-btn"
									disabled={isSaving}
								>
									<Pencil size={14} /> Sửa
								</button>
							</div>

							<div className="address-item-body">
								<p className="recipient-info">
									<strong>Người nhận:</strong>{' '}
									{currentUser.fullName || 'Độc giả StoryVerse'}
									{currentUser.phone ? ` · ${currentUser.phone}` : ''}
								</p>
								<p className="address-detail-text">
									<strong>Địa chỉ:</strong> {addr.specificAddress}, {addr.ward},{' '}
									{addr.district}, {addr.city}
								</p>
							</div>

							<div className="address-card-footer">
								{!addr.isDefault && (
									<button
										type="button"
										className="set-default-btn"
										onClick={() => handleSetDefault(addr.id)}
										disabled={isSaving}
									>
										<Star size={14} /> Đặt làm mặc định
									</button>
								)}
								<button
									type="button"
									className="delete-address-btn"
									onClick={() => handleRemoveAddress(addr.id)}
									disabled={addresses.length === 1 || isSaving}
									title={
										addresses.length === 1
											? 'Không thể xóa địa chỉ cuối cùng'
											: 'Xóa địa chỉ này'
									}
								>
									<Trash2 size={14} /> Xóa
								</button>
							</div>
						</div>
					))}
				</div>
			) : (
				!isFormOpen && (
					<div className="address-empty-state">
						<MapPin size={26} />
						<p>Bạn chưa có địa chỉ giao hàng nào được lưu.</p>
						<button
							type="button"
							className="add-address-btn"
							onClick={handleAddNewClick}
						>
							<Plus size={15} /> Thêm địa chỉ đầu tiên
						</button>
					</div>
				)
			)}
		</div>
	);

	if (embedded) {
		return content;
	}

	return (
		<div className="profile-page-container">
			<div className="profile-content address-management-container">{content}</div>
		</div>
	);
};

export default AddressManagementPage;
