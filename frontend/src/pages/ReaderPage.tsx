import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { type ComicDetail, type ChapterSummary, type ChapterContent } from '../types/comicTypes';
import { FiChevronLeft, FiChevronRight, FiChevronDown, FiHome, FiLock } from 'react-icons/fi';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import ChapterChat from '../components/common/Chat/ChapterChat';
import { saveReadingBookmark } from '../utils/bookmarkApi';
import '../assets/styles/ReaderPage.css';
import minusImage from '../assets/images/minus.webp';
import plusImage from '../assets/images/plus.webp';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const TOKEN_STORAGE_KEY = 'storyverse_token';

const ReaderPage: React.FC = () => {
	const { comicId, chapterNumber: chapterNumParam } = useParams<{
		comicId: string;
		chapterNumber: string;
	}>();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { currentUser, unlockChapter, openLoginRequest } = useAuth();
	const { showToast } = useToast();

	const [comic, setComic] = useState<ComicDetail | null>(null);
	const [allChapters, setAllChapters] = useState<ChapterSummary[]>([]);
	const [currentChapterData, setCurrentChapterData] = useState<ChapterSummary | null>(null);

	const [chapterImages, setChapterImages] = useState<string[]>([]);

	const [displayedImages, setDisplayedImages] = useState<string[]>([]);

	const [unlockedChapters, setUnlockedChapters] = useState<Set<number>>(new Set());
	const [isLoading, setIsLoading] = useState(true);
	const [currentPage, setCurrentPage] = useState(1);
	const [isSavingBookmark, setIsSavingBookmark] = useState(false);
	const [lastSavedPage, setLastSavedPage] = useState<{ chapterId: number; page: number } | null>(
		null,
	);

	const [scale, setScale] = useState(1);
	const MIN_SCALE = 1;
	const SCALE_STEP = 0.1;
	const containerRef = useRef<HTMLDivElement>(null);
	const pageRefs = useRef<Record<number, HTMLImageElement | null>>({});
	const pendingScrollPageRef = useRef<number | null>(null);
	const pendingScrollTimerRef = useRef<number | null>(null);
	const lastSavedRef = useRef<{ chapterId: number; page: number } | null>(null);
	const latestProgressRef = useRef<{
		comicId: number;
		chapterId: number;
		pageNumber: number;
		totalPages: number;
	} | null>(null);

	const observer = useRef<IntersectionObserver | null>(null);
	const BATCH_SIZE = 10;

	const requestedPageParam = useMemo(() => {
		const raw = Number(searchParams.get('page'));
		return Number.isInteger(raw) && raw > 1 ? raw : 1;
	}, [searchParams]);

	const lastImageElementRef = useCallback(
		(node: HTMLImageElement) => {
			if (isLoading) return;
			if (observer.current) observer.current.disconnect();

			observer.current = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting) {
					setDisplayedImages((prevDisplayed) => {
						if (prevDisplayed.length >= chapterImages.length) {
							return prevDisplayed;
						}
						const nextBatch = chapterImages.slice(
							prevDisplayed.length,
							prevDisplayed.length + BATCH_SIZE,
						);
						return [...prevDisplayed, ...nextBatch];
					});
				}
			});

			if (node) observer.current.observe(node);
		},
		[isLoading, chapterImages],
	);

	const zoomIn = () => {
		if (!containerRef.current) return;

		const baseWidth = containerRef.current.scrollWidth;
		const screenWidth = document.documentElement.clientWidth;

		if (baseWidth === 0) return;

		const maxScale = screenWidth / baseWidth;

		setScale((prevScale) => {
			const nextScale = prevScale + SCALE_STEP;
			if (nextScale > maxScale) {
				return maxScale;
			}
			return nextScale;
		});
	};

	const zoomOut = () => {
		setScale((prevScale) => Math.max(prevScale - SCALE_STEP, MIN_SCALE));
	};

	useEffect(() => {
		if (!comicId) {
			navigate('/404');
			return;
		}
		setIsLoading(true);

		fetch(`${API_URL}/comics/${comicId}`)
			.then((res) => res.json())
			.then((data: ComicDetail) => {
				setComic(data);
				const chapters = data.chapters.map((ch) => ({
					...ch,
					chapterNumber: parseFloat(String(ch.chapterNumber)),
					price: ch.price || 0,
				}));
				setAllChapters(chapters);
			})
			.catch((err) => {
				console.error('Lỗi tải thông tin truyện:', err);
				navigate('/404');
			});
	}, [comicId, navigate]);

	useEffect(() => {
		if (!comic) return;

		const fetchUnlockedData = async () => {
			const unlockedSet = new Set<number>();
			comic.chapters.forEach((chap) => {
				if (chap.price === 0) {
					unlockedSet.add(chap.id);
				}
			});

			if (currentUser) {
				try {
					const token = localStorage.getItem(TOKEN_STORAGE_KEY);
					const response = await fetch(`${API_URL}/users/unlocked-chapters`, {
						headers: { Authorization: `Bearer ${token}` },
					});
					if (response.ok) {
						const unlockedData: { chapterId: number }[] = await response.json();
						unlockedData.forEach((item) => unlockedSet.add(item.chapterId));
					}
				} catch (error) {
					console.error('Lỗi fetch unlocked chapters:', error);
				}
			}
			setUnlockedChapters(unlockedSet);
		};

		fetchUnlockedData();
	}, [comic, currentUser]);

	useEffect(() => {
		if (allChapters.length === 0 || !chapterNumParam || unlockedChapters.size === 0) return;

		const currentChapterNum = Number(chapterNumParam);
		const foundChapter = allChapters.find((c) => c.chapterNumber === currentChapterNum);

		if (!foundChapter) {
			const firstChapter = allChapters.sort(
				(a, b) => Number(a.chapterNumber) - Number(b.chapterNumber),
			)[0];
			if (firstChapter) {
				navigate(`/read/${comicId}/${firstChapter.chapterNumber}`, { replace: true });
			}
			return;
		}

		setCurrentChapterData(foundChapter);

		const isUnlocked = foundChapter.price === 0 || unlockedChapters.has(foundChapter.id);

		if (isUnlocked) {
			setIsLoading(true);
			setChapterImages([]);
			setDisplayedImages([]);

			const token = localStorage.getItem(TOKEN_STORAGE_KEY);

			fetch(`${API_URL}/comics/${comicId}/chapters/${foundChapter.id}`, {
				headers: {
					Authorization: `Bearer ${token}`,
				},
			})
				.then((res) => {
					if (!res.ok) {
						console.error('Fetch chapter content failed with status:', res.status);
						throw new Error(
							`Không thể tải nội dung chương (Lỗi: ${res.status}). Có thể bạn cần đăng nhập lại.`,
						);
					}
					return res.json();
				})
				.then((data: ChapterContent) => {
					if (!Array.isArray(data.contentUrls)) {
						console.error('Dữ liệu trả về không phải là mảng:', data.contentUrls);
						throw new Error('Lỗi định dạng dữ liệu từ server.');
					}
					setChapterImages(data.contentUrls);
					pageRefs.current = {};

					const safeTargetPage =
						requestedPageParam > 1 && data.contentUrls.length > 0
							? Math.min(requestedPageParam, data.contentUrls.length)
							: 1;
					const initialCount = Math.max(BATCH_SIZE, safeTargetPage + 3);

					setDisplayedImages(data.contentUrls.slice(0, initialCount));
					setCurrentPage(safeTargetPage);

					if (safeTargetPage > 1) {
						pendingScrollPageRef.current = safeTargetPage;
						showToast(`Đang tiếp tục từ Trang ${safeTargetPage}`, 'info');
					} else {
						pendingScrollPageRef.current = null;
					}
				})
				.catch((err) => {
					console.error('Lỗi tải ảnh chương (fetch/catch):', err);
					showToast(err.message, 'error');
					setChapterImages([]);
					setDisplayedImages([]);
				})
				.finally(() => {
					setIsLoading(false);
					if (!pendingScrollPageRef.current) {
						window.scrollTo(0, 0);
					}
				});
		} else {
			setChapterImages([]);
			setDisplayedImages([]);
			setCurrentPage(1);
			pendingScrollPageRef.current = null;
			setIsLoading(false);
			window.scrollTo(0, 0);
		}
	}, [
		chapterNumParam,
		allChapters,
		comicId,
		unlockedChapters,
		navigate,
		showToast,
		requestedPageParam,
	]);

	const isUnlocked = useMemo(() => {
		if (!currentChapterData) return false;
		if (currentChapterData.price === 0) return true;
		return unlockedChapters.has(currentChapterData.id);
	}, [currentChapterData, unlockedChapters]);

	const scrollToPageNumber = useCallback((pageNum: number) => {
		const targetEl = pageRefs.current[pageNum];
		if (!targetEl) return;
		const headerOffset = 68;
		const top = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
		window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
	}, []);

	const clearPendingScroll = useCallback(() => {
		pendingScrollPageRef.current = null;
		if (pendingScrollTimerRef.current !== null) {
			window.clearTimeout(pendingScrollTimerRef.current);
			pendingScrollTimerRef.current = null;
		}
	}, []);

	useEffect(() => {
		if (isLoading || !pendingScrollPageRef.current || displayedImages.length === 0) return;

		const targetPage = pendingScrollPageRef.current;
		const frameId = window.requestAnimationFrame(() => {
			scrollToPageNumber(targetPage);
		});

		if (pendingScrollTimerRef.current !== null) {
			window.clearTimeout(pendingScrollTimerRef.current);
		}
		pendingScrollTimerRef.current = window.setTimeout(() => {
			pendingScrollPageRef.current = null;
			pendingScrollTimerRef.current = null;
		}, 2500);

		const handleUserInterrupt = () => {
			clearPendingScroll();
		};

		window.addEventListener('wheel', handleUserInterrupt, { passive: true, once: true });
		window.addEventListener('touchmove', handleUserInterrupt, { passive: true, once: true });

		return () => {
			window.cancelAnimationFrame(frameId);
			window.removeEventListener('wheel', handleUserInterrupt);
			window.removeEventListener('touchmove', handleUserInterrupt);
		};
	}, [isLoading, displayedImages.length, scrollToPageNumber, clearPendingScroll]);

	useEffect(() => {
		if (isLoading || !isUnlocked || displayedImages.length === 0) return;

		let rafId: number | null = null;

		const detectCurrentPage = () => {
			rafId = null;
			if (pendingScrollPageRef.current !== null) return;

			const viewportAnchor = window.innerHeight * 0.35;
			let detectedPage = 1;

			for (let page = 1; page <= displayedImages.length; page++) {
				const imgEl = pageRefs.current[page];
				if (!imgEl) continue;
				const rect = imgEl.getBoundingClientRect();
				if (rect.top <= viewportAnchor) {
					detectedPage = page;
				} else {
					break;
				}
			}

			setCurrentPage((prev) => (prev === detectedPage ? prev : detectedPage));
		};

		const handleScroll = () => {
			if (rafId !== null) return;
			rafId = window.requestAnimationFrame(detectCurrentPage);
		};

		window.addEventListener('scroll', handleScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', handleScroll);
			if (rafId !== null) {
				window.cancelAnimationFrame(rafId);
			}
		};
	}, [isLoading, isUnlocked, displayedImages.length]);

	const persistBookmark = useCallback(
		async (
			payload: {
				comicId: number;
				chapterId: number;
				pageNumber: number;
				totalPages: number;
			},
			options?: { keepalive?: boolean; showFeedback?: boolean },
		) => {
			if (!currentUser) return;
			try {
				setIsSavingBookmark(true);
				await saveReadingBookmark(payload, { keepalive: options?.keepalive });
				const saved = { chapterId: payload.chapterId, page: payload.pageNumber };
				lastSavedRef.current = saved;
				setLastSavedPage(saved);
				if (options?.showFeedback) {
					showToast(
						`Đã đánh dấu Chương ${currentChapterData?.chapterNumber} · Trang ${payload.pageNumber}`,
						'success',
					);
				}
			} catch (error) {
				console.error('Lỗi lưu tiến độ đọc:', error);
				if (options?.showFeedback) {
					showToast('Không thể lưu vị trí đọc lúc này.', 'error');
				}
			} finally {
				setIsSavingBookmark(false);
			}
		},
		[currentUser, currentChapterData?.chapterNumber, showToast],
	);

	useEffect(() => {
		if (!currentUser || !isUnlocked || !comic || !currentChapterData || chapterImages.length === 0) {
			latestProgressRef.current = null;
			return;
		}

		const payload = {
			comicId: comic.id,
			chapterId: currentChapterData.id,
			pageNumber: currentPage,
			totalPages: chapterImages.length,
		};
		latestProgressRef.current = payload;

		const alreadySaved =
			lastSavedRef.current?.chapterId === payload.chapterId &&
			lastSavedRef.current?.page === payload.pageNumber;
		if (alreadySaved) return;

		const timer = window.setTimeout(() => {
			void persistBookmark(payload);
		}, 900);

		return () => {
			window.clearTimeout(timer);
		};
	}, [currentUser, isUnlocked, comic, currentChapterData, chapterImages.length, currentPage, persistBookmark]);

	useEffect(() => {
		const flushLatestProgress = () => {
			const payload = latestProgressRef.current;
			if (!currentUser || !payload) return;
			const alreadySaved =
				lastSavedRef.current?.chapterId === payload.chapterId &&
				lastSavedRef.current?.page === payload.pageNumber;
			if (alreadySaved) return;
			lastSavedRef.current = { chapterId: payload.chapterId, page: payload.pageNumber };
			void saveReadingBookmark(payload, { keepalive: true }).catch(() => {});
		};

		const handleVisibilityChange = () => {
			if (document.visibilityState === 'hidden') {
				flushLatestProgress();
			}
		};

		document.addEventListener('visibilitychange', handleVisibilityChange);
		return () => {
			document.removeEventListener('visibilitychange', handleVisibilityChange);
			flushLatestProgress();
		};
	}, [currentUser]);

	const handleManualBookmark = () => {
		if (!currentUser) {
			openLoginRequest();
			return;
		}
		if (!comic || !currentChapterData || chapterImages.length === 0) return;

		void persistBookmark(
			{
				comicId: comic.id,
				chapterId: currentChapterData.id,
				pageNumber: currentPage,
				totalPages: chapterImages.length,
			},
			{ showFeedback: true },
		);
	};

	const isCurrentPageSaved =
		Boolean(currentChapterData) &&
		lastSavedPage?.chapterId === currentChapterData?.id &&
		lastSavedPage?.page === currentPage;

	const currentChapterIndex = useMemo(() => {
		if (!currentChapterData) return -1;
		const sortedChapters = [...allChapters].sort(
			(a, b) => Number(a.chapterNumber) - Number(b.chapterNumber),
		);
		return sortedChapters.findIndex((c) => c.id === currentChapterData.id);
	}, [allChapters, currentChapterData]);

	const sortedChapters = useMemo(() => {
		return [...allChapters].sort((a, b) => Number(a.chapterNumber) - Number(b.chapterNumber));
	}, [allChapters]);

	const prevChapter = useMemo(
		() => (currentChapterIndex > 0 ? sortedChapters[currentChapterIndex - 1] : null),
		[sortedChapters, currentChapterIndex],
	);
	const nextChapter = useMemo(
		() =>
			currentChapterIndex < sortedChapters.length - 1
				? sortedChapters[currentChapterIndex + 1]
				: null,
		[sortedChapters, currentChapterIndex],
	);

	const isNextChapterUnlocked = useMemo(() => {
		if (!nextChapter) return false;
		if (nextChapter.price === 0) return true;
		return unlockedChapters.has(nextChapter.id);
	}, [nextChapter, unlockedChapters]);

	const goToChapter = useCallback(
		(chapterNum: number) => {
			navigate(`/read/${comicId}/${chapterNum}`);
		},
		[comicId, navigate],
	);

	const handleChapterSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
		const selectedChapterId = Number(e.target.value);
		const selectedChapter = allChapters.find((c) => c.id === selectedChapterId);
		if (selectedChapter) {
			goToChapter(Number(selectedChapter.chapterNumber));
		}
	};

	const handleUnlockChapter = async (chapterToUnlock: ChapterSummary) => {
		if (!currentUser || !chapterToUnlock || !comic) {
			showToast('Vui lòng đăng nhập để mở khóa chương.', 'warning');
			return false;
		}
		if (currentUser.coinBalance < chapterToUnlock.price) {
			showToast('Số dư Xu không đủ. Vui lòng nạp thêm Xu.', 'error');
			navigate('/recharge');
			return false;
		}

		try {
			const result = await unlockChapter(chapterToUnlock.id);
			if (result) {
				setUnlockedChapters((prev) => new Set(prev).add(chapterToUnlock.id));
				showToast(
					`Đã mở khóa Chương ${chapterToUnlock.chapterNumber} với ${chapterToUnlock.price} Xu!`,
					'success',
				);
				return true;
			}
			return false;
		} catch (e: any) {
			showToast(e.message || 'Lỗi khi mở khóa chương.', 'error');
			return false;
		}
	};

	const handleUnlockCurrentChapter = () => {
		if (currentChapterData) {
			handleUnlockChapter(currentChapterData);
		}
	};

	const handleUnlockAndNavigate = async () => {
		if (nextChapter) {
			const success = await handleUnlockChapter(nextChapter);
			if (success) {
				goToChapter(Number(nextChapter.chapterNumber));
			}
		}
	};

	if (!comic) {
		return <div className="reader-loading">Đang tải truyện...</div>;
	}

	if (!currentChapterData) {
		return <div className="reader-loading">Đang tải chương...</div>;
	}

	return (
		<>
			<div className="reader-header-bar">
				<div className="chapter-selector-group">
					<Link
						to={`/comic/${comicId}`}
						className="nav-button home-btn"
						title="Quay lại chi tiết truyện"
					>
						<FiHome />
					</Link>
					<button
						className="nav-button prev-chap-button"
						onClick={() => goToChapter(Number(prevChapter!.chapterNumber))}
						disabled={
							!prevChapter ||
							!(prevChapter.price === 0 || unlockedChapters.has(prevChapter.id))
						}
					>
						<FiChevronLeft />
					</button>
					<div className="select-wrapper">
						<select
							value={currentChapterData.id}
							onChange={handleChapterSelect}
							className="chapter-select-dropdown"
						>
							{sortedChapters.map((chap) => (
								<option
									key={chap.id}
									value={chap.id}
									disabled={!(chap.price === 0 || unlockedChapters.has(chap.id))}
								>
									{chap.price === 0 || unlockedChapters.has(chap.id) ? '' : '🔒 '}
									Chương {chap.chapterNumber}
								</option>
							))}
						</select>
						<FiChevronDown className="select-arrow" />
					</div>
					<button
						className="nav-button next-chap-button"
						onClick={() => goToChapter(Number(nextChapter!.chapterNumber))}
						disabled={!nextChapter || !isNextChapterUnlocked}
					>
						<FiChevronRight />
					</button>
				</div>

				{isUnlocked && chapterImages.length > 0 && (
					<div className="reader-progress-controls">
						<span className="reader-page-badge" title="Trang hiện tại">
							Trang {currentPage} / {chapterImages.length}
						</span>
						<button
							type="button"
							className={`nav-button reader-bookmark-btn ${isCurrentPageSaved ? 'saved' : ''}`}
							onClick={handleManualBookmark}
							disabled={isSavingBookmark}
							title={
								isCurrentPageSaved
									? `Đã lưu vị trí đọc ở Trang ${currentPage}`
									: 'Đánh dấu trang đang đọc'
							}
						>
							{isCurrentPageSaved ? (
								<BookmarkCheck size={16} />
							) : (
								<Bookmark size={16} />
							)}
							<span>{isCurrentPageSaved ? 'Đã lưu' : 'Đánh dấu'}</span>
						</button>
					</div>
				)}
			</div>

			<div className="reader-content">
				{isUnlocked ? (
					<div
						className="chapter-images-container"
						style={{ transform: `scale(${scale})` }}
						ref={containerRef}
					>
						{isLoading ? (
							<p style={{ color: 'white', padding: '2rem' }}>Đang tải ảnh...</p>
						) : (
							displayedImages.map((src, index) => {
								const pageNum = index + 1;
								const isLast = index === displayedImages.length - 1;
								return (
									<img
										key={index}
										ref={(node) => {
											pageRefs.current[pageNum] = node;
											if (isLast && node) {
												lastImageElementRef(node);
											}
										}}
										data-page={pageNum}
										src={src}
										alt={`Trang ${pageNum}`}
										className="chapter-image"
										onLoad={() => {
											if (
												pendingScrollPageRef.current !== null &&
												pageNum <= pendingScrollPageRef.current
											) {
												scrollToPageNumber(pendingScrollPageRef.current);
											}
										}}
									/>
								);
							})
						)}
						{!isLoading && chapterImages.length === 0 && (
							<p style={{ color: 'white', padding: '2rem' }}>
								Không tải được nội dung chương. (Bạn có thể F12 xem Console Log).
							</p>
						)}
					</div>
				) : (
					<div className="chapter-locked-overlay">
						<FiLock className="lock-icon" />
						<h2 className="locked-title">
							Chương {currentChapterData.chapterNumber} Bị Khóa
						</h2>
						<p className="locked-message">
							Bạn cần mở khóa chương này để tiếp tục đọc.
						</p>
						<button className="unlock-button" onClick={handleUnlockCurrentChapter}>
							Mở khóa với {currentChapterData.price} Xu?
						</button>
					</div>
				)}
			</div>

			<div className="reader-footer-bar">
				<button
					className="nav-button"
					onClick={() => goToChapter(Number(prevChapter!.chapterNumber))}
					disabled={
						!prevChapter ||
						!(prevChapter.price === 0 || unlockedChapters.has(prevChapter.id))
					}
				>
					<FiChevronLeft /> Chương trước
				</button>
				{!nextChapter ? (
					<button className="nav-button" disabled>
						Hết truyện
					</button>
				) : isNextChapterUnlocked ? (
					<button
						className="nav-button"
						onClick={() => goToChapter(Number(nextChapter.chapterNumber))}
					>
						Chương kế tiếp <FiChevronRight />
					</button>
				) : (
					<button
						className="nav-button unlock-next-btn"
						onClick={handleUnlockAndNavigate}
					>
						<FiLock style={{ marginRight: '0.25rem' }} />
						Mở khóa Chương {nextChapter.chapterNumber} ({nextChapter.price} Xu)
					</button>
				)}
			</div>

			<div className="zoom-controls">
				<button onClick={zoomIn} className="zoom-btn" title="Phóng to">
					<img src={plusImage} alt="Phóng to" />
				</button>
				<button onClick={zoomOut} className="zoom-btn" title="Thu nhỏ">
					<img src={minusImage} alt="Thu nhỏ" />
				</button>
			</div>

			{isUnlocked && (
				<div className="chapter-chat-wrapper">
					<ChapterChat comicId={Number(comic.id)} chapterId={currentChapterData.id} />
				</div>
			)}
		</>
	);
};

export default ReaderPage;
