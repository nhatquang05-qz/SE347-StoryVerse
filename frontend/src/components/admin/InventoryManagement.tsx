import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
	Package,
	Plus,
	PlusCircle,
	SlidersHorizontal,
	History,
	RefreshCw,
	Search,
	AlertTriangle,
	Clock,
	Pencil,
	Trash2,
	X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { ComicSummary, Genre } from '../../types/comicTypes';
import GenreStatsPanel from './GenreStatsPanel';
import type {
	InventoryItem,
	InventoryOverviewResponse,
	InventorySummary,
	InventoryTransaction,
	InventoryTransactionType,
	StockStatus,
} from '../../types/inventoryTypes';
import '../../assets/styles/InventoryManagement.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const formatCurrency = (value: number) =>
	`${Math.round(Number(value || 0)).toLocaleString('vi-VN')} đ`;

const formatNumber = (value: number) => Number(value || 0).toLocaleString('vi-VN');

const STOCK_STATUS_LABELS: Record<StockStatus, { label: string; className: string }> = {
	IN_STOCK: { label: 'Còn hàng', className: 'invm-badge invm-badge--ok' },
	LOW_STOCK: { label: 'Sắp hết', className: 'invm-badge invm-badge--warn' },
	OUT_OF_STOCK: { label: 'Hết hàng', className: 'invm-badge invm-badge--danger' },
};

const TX_TYPE_LABELS: Record<InventoryTransactionType, { label: string; className: string }> = {
	IMPORT: { label: 'Nhập kho', className: 'invm-badge invm-badge--ok' },
	SALE: { label: 'Xuất bán', className: 'invm-badge invm-badge--info' },
	RESTORE: { label: 'Hoàn kho', className: 'invm-badge invm-badge--warn' },
	ADJUSTMENT: { label: 'Kiểm kê', className: 'invm-badge invm-badge--neutral' },
};

interface InventoryManagementProps {
	allComics?: ComicSummary[];
	allGenres?: Genre[];
	onAddComic?: () => void;
	onEditComic?: (comic: ComicSummary) => void;
	onDeleteComic?: (comic: ComicSummary) => Promise<boolean>;
}

const toComicSummary = (item: InventoryItem): ComicSummary => ({
	id: item.id,
	title: item.title,
	author: item.author || undefined,
	coverImageUrl: item.coverImageUrl,
	status: item.status,
	isDigital: false,
	price: item.price,
	stockQuantity: item.stockQuantity,
	costPrice: item.costPrice,
	lowStockThreshold: item.lowStockThreshold,
	soldCount: item.soldCount,
	views: 0,
	updatedAt: item.updatedAt,
	averageRating: 0,
	totalReviews: 0,
});

const InventoryManagement: React.FC<InventoryManagementProps> = ({
	allComics = [],
	allGenres = [],
	onAddComic,
	onEditComic,
	onDeleteComic,
}) => {
	const { token } = useAuth();
	const { showToast } = useToast();

	const [activeTab, setActiveTab] = useState<'stock' | 'history'>('stock');
	const [summary, setSummary] = useState<InventorySummary | null>(null);
	const [items, setItems] = useState<InventoryItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState('');
	const [statusFilter, setStatusFilter] = useState<'ALL' | StockStatus>('ALL');
	const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);

	// Lịch sử nhập/xuất
	const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
	const [txLoading, setTxLoading] = useState(false);
	const [txPage, setTxPage] = useState(1);
	const [txTotalPages, setTxTotalPages] = useState(1);
	const [txTypeFilter, setTxTypeFilter] = useState<string>('ALL');

	// Modal Nhập kho
	const [importModalOpen, setImportModalOpen] = useState(false);
	const [importComicId, setImportComicId] = useState<number>(0);
	const [importQty, setImportQty] = useState<number>(10);
	const [importUnitCost, setImportUnitCost] = useState<number>(0);
	const [importSupplier, setImportSupplier] = useState('');
	const [importNote, setImportNote] = useState('');
	const [submitting, setSubmitting] = useState(false);

	// Modal Kiểm kê / Điều chỉnh
	const [adjustTarget, setAdjustTarget] = useState<InventoryItem | null>(null);
	const [adjustStockQty, setAdjustStockQty] = useState<number>(0);
	const [adjustCostPrice, setAdjustCostPrice] = useState<number>(0);
	const [adjustThreshold, setAdjustThreshold] = useState<number>(10);
	const [adjustNote, setAdjustNote] = useState('');

	const [releasingExpired, setReleasingExpired] = useState(false);

	const authHeaders = useMemo(
		() => ({
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token || localStorage.getItem('storyverse_token') || ''}`,
		}),
		[token],
	);

	const fetchInventory = useCallback(async () => {
		setLoading(true);
		try {
			const params = new URLSearchParams();
			if (searchTerm.trim()) params.set('search', searchTerm.trim());
			if (statusFilter !== 'ALL') params.set('stockStatus', statusFilter);

			const res = await fetch(`${API_BASE_URL}/inventory?${params.toString()}`, {
				headers: authHeaders,
			});
			const data: InventoryOverviewResponse & { error?: string } = await res.json();
			if (!res.ok) throw new Error(data.error || 'Không thể tải dữ liệu kho hàng');
			setSummary(data.summary);
			setItems(data.items);
		} catch (err) {
			showToast(err instanceof Error ? err.message : 'Lỗi tải kho hàng', 'error');
		} finally {
			setLoading(false);
		}
	}, [authHeaders, searchTerm, statusFilter, showToast]);

	const fetchTransactions = useCallback(async () => {
		setTxLoading(true);
		try {
			const params = new URLSearchParams({
				page: String(txPage),
				limit: '15',
			});
			if (txTypeFilter !== 'ALL') params.set('type', txTypeFilter);

			const res = await fetch(`${API_BASE_URL}/inventory/transactions?${params.toString()}`, {
				headers: authHeaders,
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Không thể tải lịch sử kho');
			setTransactions(data.data || []);
			setTxTotalPages(data.pagination?.totalPages || 1);
		} catch (err) {
			showToast(err instanceof Error ? err.message : 'Lỗi tải lịch sử kho', 'error');
		} finally {
			setTxLoading(false);
		}
	}, [authHeaders, txPage, txTypeFilter, showToast]);

	useEffect(() => {
		void fetchInventory();
	}, [fetchInventory]);

	useEffect(() => {
		if (activeTab === 'history') {
			void fetchTransactions();
		}
	}, [activeTab, fetchTransactions]);

	const openImportModal = (comic?: InventoryItem) => {
		if (comic) {
			setImportComicId(comic.id);
			setImportUnitCost(comic.costPrice > 0 ? comic.costPrice : Math.round(comic.price * 0.6));
		} else if (items.length > 0) {
			setImportComicId(items[0].id);
			setImportUnitCost(
				items[0].costPrice > 0 ? items[0].costPrice : Math.round(items[0].price * 0.6),
			);
		} else {
			setImportComicId(0);
			setImportUnitCost(0);
		}
		setImportQty(10);
		setImportSupplier('');
		setImportNote('');
		setImportModalOpen(true);
	};

	const openAdjustModal = (comic: InventoryItem) => {
		setAdjustTarget(comic);
		setAdjustStockQty(comic.stockQuantity);
		setAdjustCostPrice(comic.costPrice);
		setAdjustThreshold(comic.lowStockThreshold);
		setAdjustNote('');
	};

	const selectedImportComic = useMemo(
		() => items.find((item) => item.id === importComicId) || null,
		[items, importComicId],
	);

	// Xem trước giá vốn bình quân gia quyền mới khi nhập thêm hàng
	const importPreview = useMemo(() => {
		if (!selectedImportComic || importQty <= 0) return null;
		const oldStock = selectedImportComic.stockQuantity;
		const oldCost = selectedImportComic.costPrice;
		const newStock = oldStock + importQty;
		const newAvgCost =
			newStock > 0 ? (oldStock * oldCost + importQty * importUnitCost) / newStock : importUnitCost;
		return {
			newStock,
			newAvgCost,
			receiptTotal: importQty * importUnitCost,
		};
	}, [selectedImportComic, importQty, importUnitCost]);

	const handleImportSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!importComicId || importQty <= 0 || importUnitCost < 0) {
			showToast('Vui lòng kiểm tra lại truyện, số lượng và đơn giá nhập.', 'warning');
			return;
		}
		setSubmitting(true);
		try {
			const res = await fetch(`${API_BASE_URL}/inventory/import`, {
				method: 'POST',
				headers: authHeaders,
				body: JSON.stringify({
					comicId: importComicId,
					quantity: importQty,
					unitCost: importUnitCost,
					supplier: importSupplier.trim() || undefined,
					note: importNote.trim() || undefined,
				}),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Nhập kho thất bại');
			showToast(data.message || 'Nhập kho thành công!', 'success');
			setImportModalOpen(false);
			await fetchInventory();
			if (activeTab === 'history') await fetchTransactions();
		} catch (err) {
			showToast(err instanceof Error ? err.message : 'Lỗi nhập kho', 'error');
		} finally {
			setSubmitting(false);
		}
	};

	const handleAdjustSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!adjustTarget) return;
		const diff = adjustStockQty - adjustTarget.stockQuantity;
		if (diff !== 0 && !adjustNote.trim()) {
			showToast('Vui lòng nhập lý do điều chỉnh số lượng tồn kho.', 'warning');
			return;
		}
		setSubmitting(true);
		try {
			const res = await fetch(`${API_BASE_URL}/inventory/adjust`, {
				method: 'POST',
				headers: authHeaders,
				body: JSON.stringify({
					comicId: adjustTarget.id,
					newStockQuantity: adjustStockQty,
					costPrice: adjustCostPrice,
					lowStockThreshold: adjustThreshold,
					note: adjustNote.trim(),
				}),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Điều chỉnh kho thất bại');
			showToast(data.message || 'Đã cập nhật tồn kho!', 'success');
			setAdjustTarget(null);
			await fetchInventory();
			if (activeTab === 'history') await fetchTransactions();
		} catch (err) {
			showToast(err instanceof Error ? err.message : 'Lỗi điều chỉnh kho', 'error');
		} finally {
			setSubmitting(false);
		}
	};

	const handleReleaseExpired = async () => {
		setReleasingExpired(true);
		try {
			const res = await fetch(`${API_BASE_URL}/inventory/release-expired`, {
				method: 'POST',
				headers: authHeaders,
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data.error || 'Không thể quét đơn quá hạn');
			showToast(data.message || 'Đã kiểm tra đơn quá hạn', 'success');
			await fetchInventory();
			if (activeTab === 'history') await fetchTransactions();
		} catch (err) {
			showToast(err instanceof Error ? err.message : 'Lỗi giải phóng đơn quá hạn', 'error');
		} finally {
			setReleasingExpired(false);
		}
	};

	const displayedItems = useMemo(() => {
		if (selectedGenreId === null) return items;
		const matchedComicIds = new Set(
			allComics
				.filter(
					(comic) =>
						!comic.isDigital &&
						(comic.genres || []).some((genre) => genre.id === selectedGenreId),
				)
				.map((comic) => comic.id),
		);
		return items.filter((item) => matchedComicIds.has(item.id));
	}, [items, allComics, selectedGenreId]);

	const handleDeleteItem = async (item: InventoryItem) => {
		if (!onDeleteComic) return;
		const deleted = await onDeleteComic(toComicSummary(item));
		if (deleted) {
			await fetchInventory();
			if (activeTab === 'history') await fetchTransactions();
		}
	};

	return (
		<div className="invm-page">
			<div className="invm-header">
				<div>
					<h2 className="invm-title">Quản lý Truyện giấy &amp; Kho hàng</h2>
					<p className="invm-subtitle">
						Quản lý đầu truyện giấy, nhập kho, kiểm kê tồn kho và theo dõi lịch sử xuất nhập tự động.
					</p>
				</div>
				<div className="invm-header-actions">
					<button
						type="button"
						className="invm-btn invm-btn--ghost"
						onClick={handleReleaseExpired}
						disabled={releasingExpired}
						title="Giải phóng tồn kho từ các đơn VNPAY quá 15 phút chưa thanh toán"
					>
						<Clock size={16} />
						<span>{releasingExpired ? 'Đang quét...' : 'Giải phóng đơn quá hạn'}</span>
					</button>
					<button
						type="button"
						className="invm-btn invm-btn--soft"
						onClick={() => openImportModal()}
						disabled={items.length === 0}
					>
						<PlusCircle size={16} />
						<span>Nhập hàng</span>
					</button>
					{onAddComic && (
						<button
							type="button"
							className="invm-btn invm-btn--primary"
							onClick={onAddComic}
						>
							<Plus size={16} />
							<span>Thêm mới</span>
						</button>
					)}
				</div>
			</div>

			{summary && (
				<section className="invm-kpi-grid" aria-label="Tổng quan kho hàng">
					<div className="invm-kpi-card">
						<span className="invm-kpi-label">Tổng tồn kho</span>
						<strong className="invm-kpi-value">
							{formatNumber(summary.totalUnits)} <small>cuốn</small>
						</strong>
						<span className="invm-kpi-meta">
							{formatNumber(summary.totalTitles)} đầu truyện giấy
						</span>
					</div>
					<div className="invm-kpi-card">
						<span className="invm-kpi-label">Giá trị tồn kho (giá nhập)</span>
						<strong className="invm-kpi-value">
							{formatCurrency(summary.totalInventoryValue)}
						</strong>
						<span className="invm-kpi-meta">
							Giá trị bán lẻ: {formatCurrency(summary.totalRetailValue)}
						</span>
					</div>
					<div className="invm-kpi-card invm-kpi-card--warn">
						<span className="invm-kpi-label">Sắp hết hàng</span>
						<strong className="invm-kpi-value">
							{formatNumber(summary.lowStockCount)} <small>đầu truyện</small>
						</strong>
						<span className="invm-kpi-meta">Dưới ngưỡng cảnh báo tồn</span>
					</div>
					<div className="invm-kpi-card invm-kpi-card--danger">
						<span className="invm-kpi-label">Hết hàng</span>
						<strong className="invm-kpi-value">
							{formatNumber(summary.outOfStockCount)} <small>đầu truyện</small>
						</strong>
						<span className="invm-kpi-meta">
							{summary.pendingReservedOrders > 0
								? `${summary.pendingReservedOrders} đơn đang giữ kho`
								: 'Không có đơn giữ kho'}
						</span>
					</div>
				</section>
			)}

			{allGenres.length > 0 && (
				<GenreStatsPanel
					comics={allComics}
					allGenres={allGenres}
					defaultScope="physical"
					selectedGenreId={selectedGenreId}
					onSelectGenre={setSelectedGenreId}
				/>
			)}

			<div className="invm-tabs">
				<button
					type="button"
					className={`invm-tab ${activeTab === 'stock' ? 'is-active' : ''}`}
					onClick={() => setActiveTab('stock')}
				>
					<Package size={16} />
					<span>Tồn kho hiện tại</span>
				</button>
				<button
					type="button"
					className={`invm-tab ${activeTab === 'history' ? 'is-active' : ''}`}
					onClick={() => setActiveTab('history')}
				>
					<History size={16} />
					<span>Lịch sử nhập / xuất</span>
				</button>
			</div>

			{activeTab === 'stock' ? (
				<div className="invm-panel">
					<div className="invm-toolbar">
						<div className="invm-search">
							<Search size={16} />
							<input
								type="text"
								placeholder="Tìm theo tên truyện, tác giả hoặc ID..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
							/>
						</div>
						<div className="invm-filter-pills">
							{(
								[
									{ key: 'ALL', label: 'Tất cả' },
									{ key: 'IN_STOCK', label: 'Còn hàng' },
									{ key: 'LOW_STOCK', label: 'Sắp hết' },
									{ key: 'OUT_OF_STOCK', label: 'Hết hàng' },
								] as const
							).map((pill) => (
								<button
									key={pill.key}
									type="button"
									className={`invm-pill ${statusFilter === pill.key ? 'is-active' : ''}`}
									onClick={() => setStatusFilter(pill.key)}
								>
									{pill.label}
								</button>
							))}
							<button
								type="button"
								className="invm-icon-btn"
								onClick={() => void fetchInventory()}
								title="Tải lại"
								aria-label="Tải lại"
							>
								<RefreshCw size={15} />
							</button>
						</div>
					</div>

					<div className="invm-table-wrap">
						<table className="invm-table">
							<thead>
								<tr>
									<th>Truyện giấy</th>
									<th className="invm-num">Tồn kho</th>
									<th className="invm-num">Giá nhập TB</th>
									<th className="invm-num">Giá bán</th>
									<th className="invm-num">Lãi / cuốn</th>
									<th className="invm-num">Giá trị kho</th>
									<th>Trạng thái</th>
									<th className="invm-actions-col">Thao tác</th>
								</tr>
							</thead>
							<tbody>
								{loading ? (
									<tr>
										<td colSpan={8} className="invm-empty">
											Đang tải dữ liệu kho...
										</td>
									</tr>
								) : displayedItems.length === 0 ? (
									<tr>
										<td colSpan={8} className="invm-empty">
											Không có truyện giấy nào khớp bộ lọc.
										</td>
									</tr>
								) : (
									displayedItems.map((item) => {
										const st = STOCK_STATUS_LABELS[item.stockStatus];
										return (
											<tr key={item.id}>
												<td>
													<div className="invm-comic-cell">
														<img
															src={item.coverImageUrl}
															alt={item.title}
															className="invm-thumb"
														/>
														<div>
															<strong className="invm-comic-title">
																{item.title}
															</strong>
															<span className="invm-comic-meta">
																#{item.id} · {item.author || 'Chưa rõ tác giả'}
															</span>
														</div>
													</div>
												</td>
												<td className="invm-num">
													<strong className="invm-stock-num">
														{formatNumber(item.stockQuantity)}
													</strong>
													<span className="invm-sub-cell">
														Ngưỡng: {item.lowStockThreshold}
													</span>
												</td>
												<td className="invm-num">
													{formatCurrency(item.costPrice)}
												</td>
												<td className="invm-num">
													{formatCurrency(item.price)}
												</td>
												<td className="invm-num">
													<span
														className={
															item.unitProfit >= 0
																? 'invm-profit-pos'
																: 'invm-profit-neg'
														}
													>
														{formatCurrency(item.unitProfit)}
													</span>
													<span className="invm-sub-cell">
														{item.profitMargin}%
													</span>
												</td>
												<td className="invm-num">
													{formatCurrency(item.inventoryValue)}
												</td>
												<td>
													<span className={st.className}>{st.label}</span>
												</td>
												<td className="invm-actions-col">
													<div className="invm-row-actions">
														<button
															type="button"
															className="invm-btn-sm invm-btn-sm--primary"
															onClick={() => openImportModal(item)}
														>
															<PlusCircle size={14} /> Nhập
														</button>
														<button
															type="button"
															className="invm-btn-sm invm-btn-sm--ghost"
															onClick={() => openAdjustModal(item)}
														>
															<SlidersHorizontal size={14} /> Kiểm kê
														</button>
														{onEditComic && (
															<button
																type="button"
																className="invm-btn-sm invm-btn-sm--edit"
																onClick={() =>
																	onEditComic(
																		toComicSummary(item),
																	)
																}
															>
																<Pencil size={14} /> Sửa chi tiết
															</button>
														)}
														{onDeleteComic && (
															<button
																type="button"
																className="invm-btn-sm invm-btn-sm--danger"
																onClick={() =>
																	void handleDeleteItem(item)
																}
																title={`Xóa "${item.title}"`}
																aria-label={`Xóa ${item.title}`}
															>
																<Trash2 size={14} />
															</button>
														)}
													</div>
												</td>
											</tr>
										);
									})
								)}
							</tbody>
						</table>
					</div>
				</div>
			) : (
				<div className="invm-panel">
					<div className="invm-toolbar">
						<div className="invm-filter-pills">
							{(
								[
									{ key: 'ALL', label: 'Tất cả' },
									{ key: 'IMPORT', label: 'Nhập kho' },
									{ key: 'SALE', label: 'Xuất bán' },
									{ key: 'RESTORE', label: 'Hoàn kho' },
									{ key: 'ADJUSTMENT', label: 'Kiểm kê' },
								] as const
							).map((pill) => (
								<button
									key={pill.key}
									type="button"
									className={`invm-pill ${txTypeFilter === pill.key ? 'is-active' : ''}`}
									onClick={() => {
										setTxTypeFilter(pill.key);
										setTxPage(1);
									}}
								>
									{pill.label}
								</button>
							))}
						</div>
						<button
							type="button"
							className="invm-icon-btn"
							onClick={() => void fetchTransactions()}
							title="Tải lại lịch sử"
						>
							<RefreshCw size={15} />
						</button>
					</div>

					<div className="invm-table-wrap">
						<table className="invm-table">
							<thead>
								<tr>
									<th>Thời gian</th>
									<th>Truyện</th>
									<th>Loại</th>
									<th className="invm-num">Thay đổi</th>
									<th className="invm-num">Tồn trước → sau</th>
									<th className="invm-num">Đơn giá nhập</th>
									<th>Ghi chú / NCC</th>
								</tr>
							</thead>
							<tbody>
								{txLoading ? (
									<tr>
										<td colSpan={7} className="invm-empty">
											Đang tải lịch sử kho...
										</td>
									</tr>
								) : transactions.length === 0 ? (
									<tr>
										<td colSpan={7} className="invm-empty">
											Chưa có giao dịch kho nào.
										</td>
									</tr>
								) : (
									transactions.map((tx) => {
										const info = TX_TYPE_LABELS[tx.type];
										const isPositive = tx.quantityChange > 0;
										return (
											<tr key={tx.id}>
												<td>
													<div className="invm-time">
														<span>
															{new Date(
																tx.createdAt,
															).toLocaleDateString('vi-VN')}
														</span>
														<small>
															{new Date(
																tx.createdAt,
															).toLocaleTimeString('vi-VN', {
																hour: '2-digit',
																minute: '2-digit',
															})}
														</small>
													</div>
												</td>
												<td>
													<strong className="invm-comic-title">
														{tx.comicTitle}
													</strong>
													{tx.actorName && (
														<span className="invm-comic-meta">
															Bởi: {tx.actorName}
														</span>
													)}
												</td>
												<td>
													<span className={info.className}>
														{info.label}
													</span>
												</td>
												<td className="invm-num">
													<strong
														className={
															isPositive
																? 'invm-profit-pos'
																: 'invm-profit-neg'
														}
													>
														{isPositive
															? `+${tx.quantityChange}`
															: tx.quantityChange}
													</strong>
												</td>
												<td className="invm-num">
													{tx.stockBefore} → <strong>{tx.stockAfter}</strong>
												</td>
												<td className="invm-num">
													{tx.unitCost !== null && tx.unitCost !== undefined
														? formatCurrency(Number(tx.unitCost))
														: '—'}
												</td>
												<td>
													<div className="invm-note-cell">
														<span>{tx.note || '—'}</span>
														{tx.supplier && (
															<small>NCC: {tx.supplier}</small>
														)}
													</div>
												</td>
											</tr>
										);
									})
								)}
							</tbody>
						</table>
					</div>

					<div className="invm-pagination">
						<button
							type="button"
							disabled={txPage <= 1}
							onClick={() => setTxPage((p) => p - 1)}
						>
							Trước
						</button>
						<span>
							Trang {txPage} / {txTotalPages}
						</span>
						<button
							type="button"
							disabled={txPage >= txTotalPages}
							onClick={() => setTxPage((p) => p + 1)}
						>
							Sau
						</button>
					</div>
				</div>
			)}

			{/* Modal Nhập kho */}
			{importModalOpen && (
				<div
					className="invm-modal-backdrop"
					onClick={() => !submitting && setImportModalOpen(false)}
				>
					<div className="invm-modal" onClick={(e) => e.stopPropagation()}>
						<div className="invm-modal-header">
							<h3>Nhập hàng vào kho</h3>
							<button
								type="button"
								className="invm-icon-btn"
								onClick={() => setImportModalOpen(false)}
								aria-label="Đóng"
							>
								<X size={18} />
							</button>
						</div>
						<form onSubmit={handleImportSubmit} className="invm-form">
							<div className="invm-field">
								<label>Truyện giấy</label>
								<select
									value={importComicId}
									onChange={(e) => {
										const id = Number(e.target.value);
										setImportComicId(id);
										const found = items.find((it) => it.id === id);
										if (found) {
											setImportUnitCost(
												found.costPrice > 0
													? found.costPrice
													: Math.round(found.price * 0.6),
											);
										}
									}}
									required
								>
									{items.map((it) => (
										<option key={it.id} value={it.id}>
											{it.title} (Hiện tồn: {it.stockQuantity})
										</option>
									))}
								</select>
							</div>

							<div className="invm-field-row">
								<div className="invm-field">
									<label>Số lượng nhập (cuốn)</label>
									<input
										type="number"
										min={1}
										step={1}
										value={importQty}
										onChange={(e) => setImportQty(Number(e.target.value))}
										required
									/>
								</div>
								<div className="invm-field">
									<label>Đơn giá nhập (VNĐ / cuốn)</label>
									<input
										type="number"
										min={0}
										step="any"
										value={importUnitCost}
										onChange={(e) => setImportUnitCost(Number(e.target.value))}
										required
									/>
								</div>
							</div>

							<div className="invm-field">
								<label>Nhà cung cấp / NXB</label>
								<input
									type="text"
									placeholder="VD: NXB Kim Đồng, NXB Trẻ..."
									value={importSupplier}
									onChange={(e) => setImportSupplier(e.target.value)}
								/>
							</div>

							<div className="invm-field">
								<label>Ghi chú phiếu nhập</label>
								<input
									type="text"
									placeholder="VD: Nhập lô tháng 12, mã hóa đơn..."
									value={importNote}
									onChange={(e) => setImportNote(e.target.value)}
								/>
							</div>

							{importPreview && (
								<div className="invm-preview-box">
									<div>
										<span>Tổng tiền phiếu nhập</span>
										<strong>{formatCurrency(importPreview.receiptTotal)}</strong>
									</div>
									<div>
										<span>Tồn kho sau nhập</span>
										<strong>{formatNumber(importPreview.newStock)} cuốn</strong>
									</div>
									<div>
										<span>Giá nhập bình quân mới</span>
										<strong>{formatCurrency(importPreview.newAvgCost)}</strong>
									</div>
								</div>
							)}

							<div className="invm-modal-footer">
								<button
									type="button"
									className="invm-btn invm-btn--ghost"
									onClick={() => setImportModalOpen(false)}
									disabled={submitting}
								>
									Hủy
								</button>
								<button
									type="submit"
									className="invm-btn invm-btn--primary"
									disabled={submitting}
								>
									{submitting ? 'Đang lưu...' : 'Xác nhận nhập kho'}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}

			{/* Modal Kiểm kê / Điều chỉnh */}
			{adjustTarget && (
				<div
					className="invm-modal-backdrop"
					onClick={() => !submitting && setAdjustTarget(null)}
				>
					<div className="invm-modal" onClick={(e) => e.stopPropagation()}>
						<div className="invm-modal-header">
							<h3>Kiểm kê kho: {adjustTarget.title}</h3>
							<button
								type="button"
								className="invm-icon-btn"
								onClick={() => setAdjustTarget(null)}
								aria-label="Đóng"
							>
								<X size={18} />
							</button>
						</div>
						<form onSubmit={handleAdjustSubmit} className="invm-form">
							<div className="invm-field-row">
								<div className="invm-field">
									<label>
										Tồn kho thực tế (hiện tại: {adjustTarget.stockQuantity})
									</label>
									<input
										type="number"
										min={0}
										step={1}
										value={adjustStockQty}
										onChange={(e) => setAdjustStockQty(Number(e.target.value))}
										required
									/>
								</div>
								<div className="invm-field">
									<label>Ngưỡng cảnh báo sắp hết</label>
									<input
										type="number"
										min={0}
										step={1}
										value={adjustThreshold}
										onChange={(e) => setAdjustThreshold(Number(e.target.value))}
										required
									/>
								</div>
							</div>

							<div className="invm-field">
								<label>Giá nhập bình quân (VNĐ)</label>
								<input
									type="number"
									min={0}
									step="any"
									value={adjustCostPrice}
									onChange={(e) => setAdjustCostPrice(Number(e.target.value))}
									required
								/>
							</div>

							<div className="invm-field">
								<label>
									Lý do điều chỉnh{' '}
									{adjustStockQty !== adjustTarget.stockQuantity && (
										<span className="invm-required">*</span>
									)}
								</label>
								<textarea
									rows={2}
									placeholder="VD: Kiểm kê định kỳ, sách hư hỏng trong kho..."
									value={adjustNote}
									onChange={(e) => setAdjustNote(e.target.value)}
									required={adjustStockQty !== adjustTarget.stockQuantity}
								/>
							</div>

							{adjustStockQty !== adjustTarget.stockQuantity && (
								<div className="invm-alert-inline">
									<AlertTriangle size={15} />
									<span>
										Chênh lệch tồn kho:{' '}
										<strong>
											{adjustStockQty - adjustTarget.stockQuantity > 0
												? `+${adjustStockQty - adjustTarget.stockQuantity}`
												: adjustStockQty - adjustTarget.stockQuantity}{' '}
											cuốn
										</strong>
									</span>
								</div>
							)}

							<div className="invm-modal-footer">
								<button
									type="button"
									className="invm-btn invm-btn--ghost"
									onClick={() => setAdjustTarget(null)}
									disabled={submitting}
								>
									Hủy
								</button>
								<button
									type="submit"
									className="invm-btn invm-btn--primary"
									disabled={submitting}
								>
									{submitting ? 'Đang lưu...' : 'Lưu điều chỉnh'}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	);
};

export default InventoryManagement;
