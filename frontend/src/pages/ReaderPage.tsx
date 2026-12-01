import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { io, type Socket } from 'socket.io-client';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { type ComicDetail, type ChapterSummary, type ChapterContent } from '../types/comicTypes';
import { FiChevronLeft, FiChevronRight, FiChevronDown, FiHome, FiLock } from 'react-icons/fi';
import {
	Bookmark,
	BookmarkCheck,
	SlidersHorizontal,
	Users,
	StickyNote,
	Flame,
	Minimize2,
	Play,
	Pause,
	HelpCircle,
} from 'lucide-react';
import ChapterChat from '../components/common/Chat/ChapterChat';
import { type ChatMessageData } from '../components/common/Chat/ChatMessage';
import ReaderSettingsDrawer from '../components/reader/ReaderSettingsDrawer';
import DanmakuOverlay from '../components/reader/DanmakuOverlay';
import ReadPartyDrawer, {
	type PartyState,
	type PartyChatMessage,
} from '../components/reader/ReadPartyDrawer';
import ReaderNotesDrawer from '../components/reader/ReaderNotesDrawer';
import ReaderHelpModal from '../components/reader/ReaderHelpModal';
import { saveReadingBookmark } from '../utils/bookmarkApi';
import {
	loadReaderSettings,
	saveReaderSettings,
	buildReaderFilterCss,
	type ReaderSettings,
} from '../utils/readerSettings';
import {
	fetchChapterNotes,
	createReadingNote,
	deleteReadingNote,
	fetchReadingStreak,
	claimChapterCompleteReward,
	type ReadingNote,
	type ReadingStreak,
} from '../utils/readerApi';
import '../assets/styles/ReaderPage.css';
import '../assets/styles/ReaderEnhancements.css';
import minusImage from '../assets/images/minus.webp';
import plusImage from '../assets/images/plus.webp';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const SOCKET_URL = API_URL.replace(/\/api\/?$/, '') || 'http://localhost:3000';
const TOKEN_STORAGE_KEY = 'storyverse_token';
// Tạm tắt tính năng Đọc chung (Read Party); đổi thành true khi cần bật lại
const ENABLE_READ_PARTY = false;

interface ReactionBurst {
	id: string;
	emoji: string;
	userName: string;
}

const ReaderPage: React.FC = () => {
	const { comicId, chapterNumber: chapterNumParam } = useParams<{
		comicId: string;
		chapterNumber: string;
	}>();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { currentUser, unlockChapter, openLoginRequest, fetchUser, showLevelUpPopup } = useAuth();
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

	// === Tính năng nâng cao trang đọc ===
	const [readerSettings, setReaderSettings] = useState<ReaderSettings>(() =>
		loadReaderSettings(),
	);
	const [isSettingsOpen, setIsSettingsOpen] = useState(false);
	const [isNotesOpen, setIsNotesOpen] = useState(false);
	const [isPartyOpen, setIsPartyOpen] = useState(false);
	const [isHelpOpen, setIsHelpOpen] = useState(false);
	const [isZenMode, setIsZenMode] = useState(false);
	const [isAutoScrolling, setIsAutoScrolling] = useState(false);

	// Danmaku / Bình luận chương
	const [chapterMessages, setChapterMessages] = useState<ChatMessageData[]>([]);

	// Ghi chú trang & Chuỗi ngày đọc
	const [chapterNotes, setChapterNotes] = useState<ReadingNote[]>([]);
	const [isLoadingNotes, setIsLoadingNotes] = useState(false);
	const [readingStreak, setReadingStreak] = useState<ReadingStreak | null>(null);

	// Đọc chung (Read Party)
	const [partyState, setPartyState] = useState<PartyState | null>(null);
	const [partyMessages, setPartyMessages] = useState<PartyChatMessage[]>([]);
	const [floatingPartyChats, setFloatingPartyChats] = useState<PartyChatMessage[]>([]);
	const [partyReactions, setPartyReactions] = useState<ReactionBurst[]>([]);
	const partySocketRef = useRef<Socket | null>(null);
	const partySocketTokenRef = useRef<string | null>(null);
	const partyAutoJoinedRef = useRef<string | null>(null);
	const pendingPartySyncRef = useRef<{ pageNumber: number; pageProgress: number } | null>(null);

	// Theo dõi thưởng đọc chương & chống reload/spam toast trùng lặp
	const chapterStartTimeRef = useRef<number>(Date.now());
	const maxPageReachedRef = useRef<number>(1);
	const rewardAttemptedChapterRef = useRef<number | null>(null);
	const loadedChapterKeyRef = useRef<string | null>(null);
	const resumedToastKeyRef = useRef<string | null>(null);
	const readerContentRef = useRef<HTMLDivElement>(null);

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

	const requestedPartyParam = useMemo(() => {
		const raw = searchParams.get('party');
		return raw ? raw.trim().toUpperCase() : null;
	}, [searchParams]);

	const handleSettingsChange = useCallback((next: ReaderSettings) => {
		setReaderSettings(next);
		saveReaderSettings(next);
		if (next.readingMode === 'paged') {
			setIsAutoScrolling(false);
		}
	}, []);

	const readerFilterCss = useMemo(() => buildReaderFilterCss(readerSettings), [readerSettings]);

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

	const currentUserId = currentUser?.id ?? null;

	useEffect(() => {
		if (!comic) return;

		const fetchUnlockedData = async () => {
			const unlockedSet = new Set<number>();
			comic.chapters.forEach((chap) => {
				if (chap.price === 0) {
					unlockedSet.add(chap.id);
				}
			});

			if (currentUserId) {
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
			setUnlockedChapters((prev) => {
				if (
					prev.size === unlockedSet.size &&
					Array.from(unlockedSet).every((id) => prev.has(id))
				) {
					return prev;
				}
				return unlockedSet;
			});
		};

		void fetchUnlockedData();
	}, [comic, currentUserId]);

	useEffect(() => {
		if (allChapters.length === 0 || !chapterNumParam || unlockedChapters.size === 0) return;

		const currentChapterNum = Number(chapterNumParam);
		const foundChapter = allChapters.find((c) => c.chapterNumber === currentChapterNum);

		if (!foundChapter) {
			const firstChapter = [...allChapters].sort(
				(a, b) => Number(a.chapterNumber) - Number(b.chapterNumber),
			)[0];
			if (firstChapter) {
				navigate(`/read/${comicId}/${firstChapter.chapterNumber}`, { replace: true });
			}
			return;
		}

		const chapterUnlocked = foundChapter.price === 0 || unlockedChapters.has(foundChapter.id);
		const chapterLoadKey = `${comicId}-${foundChapter.id}-${chapterUnlocked}`;

		// Tránh fetch lại chương & reset vị trí cuộn nếu chương hiện tại đã được tải xong
		if (loadedChapterKeyRef.current === chapterLoadKey) {
			return;
		}
		loadedChapterKeyRef.current = chapterLoadKey;

		setCurrentChapterData(foundChapter);
		setIsAutoScrolling(false);
		chapterStartTimeRef.current = Date.now();
		maxPageReachedRef.current = 1;
		rewardAttemptedChapterRef.current = null;

		if (chapterUnlocked) {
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
					maxPageReachedRef.current = safeTargetPage;

					if (safeTargetPage > 1) {
						pendingScrollPageRef.current = safeTargetPage;
						const resumeKey = `${comicId}-${foundChapter.id}-${safeTargetPage}`;
						if (resumedToastKeyRef.current !== resumeKey) {
							resumedToastKeyRef.current = resumeKey;
							showToast(`Đang tiếp tục từ Trang ${safeTargetPage}`, 'info');
						}
					} else {
						pendingScrollPageRef.current = null;
					}
				})
				.catch((err: unknown) => {
					console.error('Lỗi tải ảnh chương (fetch/catch):', err);
					const message =
						err instanceof Error ? err.message : 'Không thể tải ảnh chương.';
					showToast(message, 'error');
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

	const jumpToPage = useCallback(
		(targetPage: number) => {
			if (chapterImages.length === 0) return;
			const safePage = Math.min(Math.max(1, targetPage), chapterImages.length);
			setCurrentPage(safePage);

			if (readerSettings.readingMode === 'paged') {
				window.scrollTo({ top: 0, behavior: 'smooth' });
				return;
			}

			setDisplayedImages((prev) => {
				if (prev.length >= safePage) return prev;
				return chapterImages.slice(0, Math.min(chapterImages.length, safePage + 3));
			});

			if (pageRefs.current[safePage]) {
				scrollToPageNumber(safePage);
			} else {
				pendingScrollPageRef.current = safePage;
			}
		},
		[chapterImages, readerSettings.readingMode, scrollToPageNumber],
	);

	const clearPendingScroll = useCallback(() => {
		pendingScrollPageRef.current = null;
		if (pendingScrollTimerRef.current !== null) {
			window.clearTimeout(pendingScrollTimerRef.current);
			pendingScrollTimerRef.current = null;
		}
	}, []);

	useEffect(() => {
		if (isLoading || !pendingScrollPageRef.current || displayedImages.length === 0) return;
		if (readerSettings.readingMode === 'paged') {
			pendingScrollPageRef.current = null;
			return;
		}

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
	}, [
		isLoading,
		displayedImages.length,
		readerSettings.readingMode,
		scrollToPageNumber,
		clearPendingScroll,
	]);

	// Phát hiện trang hiện tại khi cuộn dọc
	useEffect(() => {
		if (
			isLoading ||
			!isUnlocked ||
			displayedImages.length === 0 ||
			readerSettings.readingMode !== 'vertical'
		) {
			return;
		}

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
	}, [isLoading, isUnlocked, displayedImages.length, readerSettings.readingMode]);

	// Auto-scroll mượt cho chế độ cuộn dọc (tích luỹ phần lẻ để tốc độ thấp như 0.25x vẫn cuộn đều)
	useEffect(() => {
		if (!isAutoScrolling || readerSettings.readingMode !== 'vertical' || !isUnlocked) return;

		let frameId = 0;
		let remainder = 0;
		const speedPx = readerSettings.autoScrollSpeed * 0.75;

		const step = () => {
			const reachedBottom =
				window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
			if (reachedBottom) {
				setIsAutoScrolling(false);
				return;
			}
			remainder += speedPx;
			const delta = Math.trunc(remainder);
			if (delta >= 1) {
				window.scrollBy(0, delta);
				remainder -= delta;
			}
			frameId = window.requestAnimationFrame(step);
		};

		frameId = window.requestAnimationFrame(step);
		return () => window.cancelAnimationFrame(frameId);
	}, [isAutoScrolling, readerSettings.autoScrollSpeed, readerSettings.readingMode, isUnlocked]);

	// Phím tắt: ← / → lật trang trong chế độ Manga, Escape thoát Zen Mode / đóng drawer
	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const tag = (event.target as HTMLElement | null)?.tagName;
			if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

			if (event.key === 'Escape') {
				setIsZenMode(false);
				setIsSettingsOpen(false);
				setIsNotesOpen(false);
				setIsPartyOpen(false);
				setIsHelpOpen(false);
				setIsAutoScrolling(false);
				return;
			}

			if (readerSettings.readingMode === 'paged' && chapterImages.length > 0) {
				if (event.key === 'ArrowRight') {
					event.preventDefault();
					jumpToPage(currentPage + 1);
				} else if (event.key === 'ArrowLeft') {
					event.preventDefault();
					jumpToPage(currentPage - 1);
				}
			}
		};

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [readerSettings.readingMode, chapterImages.length, currentPage, jumpToPage]);

	// Tải chuỗi ngày đọc
	useEffect(() => {
		if (!currentUser) {
			setReadingStreak(null);
			return;
		}
		void fetchReadingStreak().then((data) => {
			if (data) setReadingStreak(data);
		});
	}, [currentUser]);

	// Tải ghi chú chương
	useEffect(() => {
		if (!currentUser || !comic || !currentChapterData || !isUnlocked) {
			setChapterNotes([]);
			return;
		}
		setIsLoadingNotes(true);
		void fetchChapterNotes(comic.id, currentChapterData.id)
			.then((notes) => setChapterNotes(notes))
			.catch((err) => console.error('Lỗi tải ghi chú chương:', err))
			.finally(() => setIsLoadingNotes(false));
	}, [currentUser, comic, currentChapterData, isUnlocked]);

	// Theo dõi maxPageReached và tự động thưởng đọc chương + Streak
	useEffect(() => {
		if (currentPage > maxPageReachedRef.current) {
			maxPageReachedRef.current = currentPage;
		}
	}, [currentPage]);

	useEffect(() => {
		if (!currentUser || !isUnlocked || !comic || !currentChapterData || chapterImages.length === 0) {
			return;
		}

		const tryClaimReward = async () => {
			if (rewardAttemptedChapterRef.current === currentChapterData.id) return;
			const ratio = maxPageReachedRef.current / chapterImages.length;
			const elapsedSec = Math.floor((Date.now() - chapterStartTimeRef.current) / 1000);

			if (ratio < 0.8 || elapsedSec < 10) return;

			rewardAttemptedChapterRef.current = currentChapterData.id;
			try {
				const result = await claimChapterCompleteReward({
					comicId: comic.id,
					chapterId: currentChapterData.id,
					pagesRead: maxPageReachedRef.current,
					totalPages: chapterImages.length,
					readingSeconds: elapsedSec,
				});

				if (result.streak) {
					setReadingStreak(result.streak);
				}

				if (result.eligible && !result.alreadyClaimed) {
					await fetchUser();
					if (result.levelUpOccurred && result.level) {
						showLevelUpPopup(result.level);
					}
					const streakText = result.streak?.currentStreak
						? ` · Chuỗi ${result.streak.currentStreak} ngày 🔥`
						: '';
					showToast(
						`Hoàn thành chương! +${result.coinsGained || 0} Xu & +EXP${streakText}`,
						'success',
					);
				}
			} catch (error) {
				console.error('Lỗi nhận thưởng hoàn thành chương:', error);
			}
		};

		const timer = window.setInterval(() => {
			void tryClaimReward();
		}, 4000);

		void tryClaimReward();

		return () => window.clearInterval(timer);
	}, [
		currentUser,
		isUnlocked,
		comic,
		currentChapterData,
		chapterImages.length,
		currentPage,
		fetchUser,
		showLevelUpPopup,
		showToast,
	]);

	// === Read Party Socket.IO ===
	const alignGuestToPagePosition = useCallback((pageNumber: number, pageProgress: number) => {
		const targetEl = pageRefs.current[pageNumber];
		if (!targetEl || targetEl.offsetHeight === 0) return false;
		const headerOffset = 68;
		const imgTop = targetEl.getBoundingClientRect().top + window.scrollY;
		const targetTop = imgTop + targetEl.offsetHeight * pageProgress - headerOffset;
		window.scrollTo({ top: Math.max(0, targetTop), behavior: 'auto' });
		return true;
	}, []);

	const handlePartySyncedRef = useRef<
		(data: {
			comicId: number;
			chapterNumber: number;
			pageNumber: number;
			pageProgress?: number;
		}) => void
	>(() => {});

	useEffect(() => {
		handlePartySyncedRef.current = (data) => {
			if (
				Number(comicId) !== data.comicId ||
				Number(chapterNumParam) !== data.chapterNumber
			) {
				const activeRoom = partyState?.roomCode || requestedPartyParam || '';
				const partyQuery = activeRoom ? `&party=${activeRoom}` : '';
				navigate(
					`/read/${data.comicId}/${data.chapterNumber}?page=${data.pageNumber}${partyQuery}`,
				);
				return;
			}

			const safePage = Math.min(Math.max(1, data.pageNumber), Math.max(1, chapterImages.length));
			const safeProgress =
				typeof data.pageProgress === 'number' && Number.isFinite(data.pageProgress)
					? Math.min(Math.max(data.pageProgress, 0), 1)
					: 0;

			setCurrentPage(safePage);

			if (readerSettings.readingMode === 'paged') {
				pendingPartySyncRef.current = null;
				window.scrollTo({ top: 0, behavior: 'auto' });
				return;
			}

			pendingPartySyncRef.current = { pageNumber: safePage, pageProgress: safeProgress };

			setDisplayedImages((prev) => {
				if (prev.length >= chapterImages.length) return prev;
				if (prev.length >= safePage + 6) return prev;
				return chapterImages.slice(0, Math.min(chapterImages.length, safePage + 8));
			});

			window.requestAnimationFrame(() => {
				alignGuestToPagePosition(safePage, safeProgress);
			});
		};
	}, [
		comicId,
		chapterNumParam,
		partyState?.roomCode,
		requestedPartyParam,
		navigate,
		readerSettings.readingMode,
		chapterImages,
		alignGuestToPagePosition,
	]);

	const ensurePartySocket = useCallback(() => {
		const token = localStorage.getItem(TOKEN_STORAGE_KEY);
		if (partySocketRef.current && partySocketTokenRef.current === token) {
			return partySocketRef.current;
		}
		if (partySocketRef.current) {
			partySocketRef.current.disconnect();
			partySocketRef.current = null;
		}

		const socket = io(SOCKET_URL, {
			auth: token ? { token } : undefined,
		});
		partySocketRef.current = socket;
		partySocketTokenRef.current = token;

		socket.on('party_state', (state: PartyState) => {
			setPartyState(state);
		});

		socket.on(
			'party_synced',
			(data: {
				comicId: number;
				chapterNumber: number;
				pageNumber: number;
				pageProgress?: number;
			}) => {
				handlePartySyncedRef.current(data);
			},
		);

		socket.on('party_message', (msg: PartyChatMessage) => {
			setPartyMessages((prev) => [...prev.slice(-49), msg]);
			setFloatingPartyChats((prev) => [...prev.slice(-3), msg]);
			window.setTimeout(() => {
				setFloatingPartyChats((prev) => prev.filter((item) => item.id !== msg.id));
			}, 4500);
		});

		socket.on('party_reaction_burst', (burst: ReactionBurst) => {
			setPartyReactions((prev) => [...prev.slice(-5), burst]);
			window.setTimeout(() => {
				setPartyReactions((prev) => prev.filter((item) => item.id !== burst.id));
			}, 2400);
		});

		return socket;
	}, []);

	useEffect(() => {
		return () => {
			if (partySocketRef.current) {
				partySocketRef.current.disconnect();
				partySocketRef.current = null;
			}
		};
	}, []);

	const handleCreateParty = useCallback(() => {
		if (!comic || !currentChapterData) return;
		if (!isUnlocked) {
			showToast('Bạn cần mở khóa chương này trước khi tạo phòng đọc chung.', 'warning');
			return;
		}
		const socket = ensurePartySocket();
		socket.emit(
			'party_create',
			{
				comicId: comic.id,
				chapterNumber: Number(currentChapterData.chapterNumber),
				pageNumber: currentPage,
				userName: currentUser?.fullName || 'Độc giả',
				avatarUrl: currentUser?.avatarUrl || '',
			},
			(res: { ok?: boolean; state?: PartyState; error?: string }) => {
				if (res?.ok && res.state) {
					setPartyState(res.state);
					setPartyMessages([]);
					showToast(`Đã tạo phòng đọc chung: ${res.state.roomCode}`, 'success');
				} else {
					showToast(res?.error || 'Không thể tạo phòng đọc chung.', 'error');
				}
			},
		);
	}, [comic, currentChapterData, currentPage, currentUser, ensurePartySocket, isUnlocked, showToast]);

	const handleJoinParty = useCallback(
		(roomCode: string) => {
			const socket = ensurePartySocket();
			socket.emit(
				'party_join',
				{
					roomCode,
					userName: currentUser?.fullName || 'Độc giả',
					avatarUrl: currentUser?.avatarUrl || '',
				},
				(res: { ok?: boolean; state?: PartyState; error?: string }) => {
					if (res?.ok && res.state) {
						setPartyState(res.state);
						showToast(`Đã vào phòng đọc chung ${res.state.roomCode}!`, 'success');
						if (
							Number(comicId) !== res.state.comicId ||
							Number(chapterNumParam) !== res.state.chapterNumber
						) {
							navigate(
								`/read/${res.state.comicId}/${res.state.chapterNumber}?page=${res.state.pageNumber}&party=${res.state.roomCode}`,
							);
						} else if (res.state.pageNumber > 1) {
							jumpToPage(res.state.pageNumber);
						}
					} else {
						showToast(res?.error || 'Không thể tham gia phòng.', 'error');
					}
				},
			);
		},
		[comicId, chapterNumParam, currentUser, ensurePartySocket, jumpToPage, navigate, showToast],
	);

	// Tự động tham gia phòng nếu mở link có ?party=CODE
	useEffect(() => {
		if (!ENABLE_READ_PARTY || !requestedPartyParam || !comic || !currentChapterData) return;
		if (partyAutoJoinedRef.current === requestedPartyParam || partyState) return;
		partyAutoJoinedRef.current = requestedPartyParam;
		handleJoinParty(requestedPartyParam);
	}, [requestedPartyParam, comic, currentChapterData, partyState, handleJoinParty]);

	const isPartyHost = Boolean(
		partyState && partySocketRef.current && partyState.hostSocketId === partySocketRef.current.id,
	);
	const isPartyGuest = Boolean(partyState && !isPartyHost);

	// Chủ phòng phát đồng bộ theo vị trí chính xác trên từng trang (pageNumber + pageProgress)
	const emitHostSync = useCallback(() => {
		if (!isPartyHost || !partyState || !comic || !currentChapterData || !partySocketRef.current) {
			return;
		}

		let activePage = currentPage;
		let pageProgress = 0;

		if (readerSettings.readingMode === 'vertical' && displayedImages.length > 0) {
			const headerOffset = 68;
			for (let page = 1; page <= displayedImages.length; page++) {
				const imgEl = pageRefs.current[page];
				if (!imgEl || imgEl.offsetHeight === 0) continue;
				const rect = imgEl.getBoundingClientRect();
				if (rect.top <= headerOffset + 4) {
					activePage = page;
					pageProgress = Math.min(
						Math.max((headerOffset - rect.top) / imgEl.offsetHeight, 0),
						1,
					);
				} else {
					break;
				}
			}
		}

		partySocketRef.current.emit('party_sync', {
			roomCode: partyState.roomCode,
			comicId: comic.id,
			chapterNumber: Number(currentChapterData.chapterNumber),
			pageNumber: activePage,
			pageProgress,
		});
	}, [
		isPartyHost,
		partyState,
		comic,
		currentChapterData,
		currentPage,
		readerSettings.readingMode,
		displayedImages.length,
	]);

	useEffect(() => {
		if (!isPartyHost) return;
		const timer = window.setTimeout(emitHostSync, 80);
		return () => window.clearTimeout(timer);
	}, [isPartyHost, emitHostSync]);

	useEffect(() => {
		if (!isPartyHost || readerSettings.readingMode !== 'vertical') return;
		let lastSent = 0;
		let trailingTimer: number | null = null;

		const handleHostScroll = () => {
			const now = Date.now();
			if (now - lastSent >= 60) {
				lastSent = now;
				emitHostSync();
			}
			if (trailingTimer !== null) {
				window.clearTimeout(trailingTimer);
			}
			trailingTimer = window.setTimeout(() => {
				emitHostSync();
				trailingTimer = null;
			}, 110);
		};

		window.addEventListener('scroll', handleHostScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', handleHostScroll);
			if (trailingTimer !== null) {
				window.clearTimeout(trailingTimer);
			}
		};
	}, [isPartyHost, readerSettings.readingMode, emitHostSync]);

	// Khi khách vào phòng, tải sẵn toàn bộ ảnh chương để không bị lệch chiều cao khi đồng bộ
	useEffect(() => {
		if (!isPartyGuest || chapterImages.length === 0) return;
		setDisplayedImages((prev) =>
			prev.length >= chapterImages.length ? prev : chapterImages,
		);
	}, [isPartyGuest, chapterImages]);

	// Khóa cuộn & phím điều hướng của khách trong phòng đọc chung (chỉ đồng bộ theo chủ phòng)
	useEffect(() => {
		if (!isPartyGuest) return;
		setIsAutoScrolling(false);

		const isInsideAllowedScrollArea = (target: EventTarget | null) => {
			if (!(target instanceof Element)) return false;
			return Boolean(
				target.closest('.reader-drawer-panel') || target.closest('.chapter-chat-container'),
			);
		};

		const blockScrollEvent = (event: Event) => {
			if (isInsideAllowedScrollArea(event.target)) return;
			event.preventDefault();
		};

		const blockScrollKeys = (event: KeyboardEvent) => {
			const tag = (event.target as HTMLElement | null)?.tagName;
			if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
			if (isInsideAllowedScrollArea(event.target)) return;

			const blockedKeys = [
				'ArrowUp',
				'ArrowDown',
				'ArrowLeft',
				'ArrowRight',
				'PageUp',
				'PageDown',
				'Home',
				'End',
				' ',
			];
			if (blockedKeys.includes(event.key)) {
				event.preventDefault();
			}
		};

		window.addEventListener('wheel', blockScrollEvent, { passive: false });
		window.addEventListener('touchmove', blockScrollEvent, { passive: false });
		window.addEventListener('keydown', blockScrollKeys, { passive: false });

		return () => {
			window.removeEventListener('wheel', blockScrollEvent);
			window.removeEventListener('touchmove', blockScrollEvent);
			window.removeEventListener('keydown', blockScrollKeys);
		};
	}, [isPartyGuest]);

	const handleLeaveParty = useCallback(() => {
		if (partySocketRef.current && partyState) {
			partySocketRef.current.emit('party_leave', { roomCode: partyState.roomCode });
		}
		pendingPartySyncRef.current = null;
		setPartyState(null);
		setPartyMessages([]);
		setFloatingPartyChats([]);
		showToast('Đã rời phòng đọc chung.', 'info');
	}, [partyState, showToast]);

	const handleSendPartyChat = useCallback(
		(message: string) => {
			if (!partySocketRef.current || !partyState) return;
			partySocketRef.current.emit('party_chat', {
				roomCode: partyState.roomCode,
				message,
			});
		},
		[partyState],
	);

	const handleSendPartyReaction = useCallback(
		(emoji: string) => {
			if (!partySocketRef.current || !partyState) return;
			partySocketRef.current.emit('party_reaction', {
				roomCode: partyState.roomCode,
				emoji,
			});
		},
		[partyState],
	);

	// Nhóm ghi chú theo số trang để hiển thị ngay bên lề phải trên màn hình rộng
	const notesByPage = useMemo(() => {
		const grouped: Record<number, ReadingNote[]> = {};
		for (const item of chapterNotes) {
			if (!grouped[item.pageNumber]) {
				grouped[item.pageNumber] = [];
			}
			grouped[item.pageNumber].push(item);
		}
		return grouped;
	}, [chapterNotes]);

	const handleAddNote = async (pageNumber: number, content: string) => {
		if (!comic || !currentChapterData) return;
		try {
			const created = await createReadingNote({
				comicId: comic.id,
				chapterId: currentChapterData.id,
				pageNumber,
				note: content,
			});
			setChapterNotes((prev) => [created, ...prev]);
			showToast(`Đã lưu ghi chú tại Trang ${pageNumber}`, 'success');
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : 'Không thể lưu ghi chú.';
			showToast(message, 'error');
		}
	};

	const handleDeleteNote = async (noteId: number) => {
		try {
			await deleteReadingNote(noteId);
			setChapterNotes((prev) => prev.filter((item) => item.id !== noteId));
			showToast('Đã xoá ghi chú.', 'info');
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : 'Không thể xoá ghi chú.';
			showToast(message, 'error');
		}
	};

	// === Bookmark tự động & thủ công ===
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
	}, [
		currentUser,
		isUnlocked,
		comic,
		currentChapterData,
		chapterImages.length,
		currentPage,
		persistBookmark,
	]);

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

	const sortedChapters = useMemo(() => {
		return [...allChapters].sort((a, b) => Number(a.chapterNumber) - Number(b.chapterNumber));
	}, [allChapters]);

	const currentChapterIndex = useMemo(() => {
		if (!currentChapterData) return -1;
		return sortedChapters.findIndex((c) => c.id === currentChapterData.id);
	}, [sortedChapters, currentChapterData]);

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
			const partyQuery = partyState ? `?party=${partyState.roomCode}` : '';
			navigate(`/read/${comicId}/${chapterNum}${partyQuery}`);
		},
		[comicId, navigate, partyState],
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
		} catch (e: unknown) {
			const message = e instanceof Error ? e.message : 'Lỗi khi mở khóa chương.';
			showToast(message, 'error');
			return false;
		}
	};

	const handleUnlockCurrentChapter = () => {
		if (currentChapterData) {
			void handleUnlockChapter(currentChapterData);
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

	const progressPercent =
		chapterImages.length > 0 ? Math.min(100, (currentPage / chapterImages.length) * 100) : 0;

	return (
		<>
			{/* Thanh tiến độ đọc trên mép trình duyệt */}
			{isUnlocked && chapterImages.length > 0 && (
				<div className="reader-top-progress" aria-hidden="true">
					<div
						className="reader-top-progress-fill"
						style={{ width: `${progressPercent}%` }}
					/>
				</div>
			)}

			{/* Nút thoát Zen Mode */}
			{isZenMode && (
				<button
					type="button"
					className="reader-zen-exit-pill"
					onClick={() => setIsZenMode(false)}
				>
					<Minimize2 size={14} />
					<span>Thoát chế độ tập trung</span>
				</button>
			)}

			{/* Thanh trạng thái khóa cuộn dành cho khách trong Read Party */}
			{ENABLE_READ_PARTY && isPartyGuest && partyState && (
				<div className="reader-party-guest-banner">
					<FiLock size={13} />
					<span>
						Đang xem đồng bộ theo Chủ phòng ({partyState.roomCode}) · Đã khóa cuộn
					</span>
					<button
						type="button"
						className="reader-party-guest-btn"
						onClick={() => setIsPartyOpen(true)}
					>
						Mở phòng
					</button>
					<button
						type="button"
						className="reader-party-guest-btn is-danger"
						onClick={handleLeaveParty}
					>
						Rời phòng
					</button>
				</div>
			)}

			<div className={`reader-header-bar ${isZenMode ? 'is-zen-hidden' : ''}`}>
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
							isPartyGuest ||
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
							disabled={isPartyGuest}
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
						disabled={isPartyGuest || !nextChapter || !isNextChapterUnlocked}
					>
						<FiChevronRight />
					</button>
				</div>

				{isUnlocked && chapterImages.length > 0 && (
					<div className="reader-progress-controls">
						<span className="reader-page-badge" title="Trang hiện tại">
							Trang {currentPage} / {chapterImages.length}
						</span>

						{readingStreak && readingStreak.currentStreak > 0 && (
							<span
								className="reader-streak-badge"
								title={`Chuỗi đọc liên tiếp ${readingStreak.currentStreak} ngày (Kỷ lục: ${readingStreak.longestStreak} ngày)`}
							>
								<Flame size={14} />
								<span>{readingStreak.currentStreak} ngày</span>
							</span>
						)}

						<div className="reader-tools-group">
							<button
								type="button"
								className={`reader-tool-btn ${isCurrentPageSaved ? 'is-active' : ''}`}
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

							{readerSettings.readingMode === 'vertical' && (
								<button
									type="button"
									className={`reader-tool-btn ${isAutoScrolling ? 'is-active' : ''}`}
									onClick={() => setIsAutoScrolling((prev) => !prev)}
									disabled={isPartyGuest}
									title={
										isPartyGuest
											? 'Đang đồng bộ theo Chủ phòng'
											: 'Bật/tắt tự động cuộn'
									}
								>
									{isAutoScrolling ? <Pause size={15} /> : <Play size={15} />}
									<span>Cuộn</span>
								</button>
							)}

							<button
								type="button"
								className={`reader-tool-btn ${isNotesOpen ? 'is-active' : ''}`}
								onClick={() => setIsNotesOpen(true)}
								title="Ghi chú cá nhân cho chương này"
							>
								<StickyNote size={16} />
								<span>Ghi chú</span>
								{chapterNotes.length > 0 && (
									<span className="reader-tool-badge">{chapterNotes.length}</span>
								)}
							</button>

							{ENABLE_READ_PARTY && (
								<button
									type="button"
									className={`reader-tool-btn ${partyState ? 'is-active' : ''}`}
									onClick={() => setIsPartyOpen(true)}
									title="Đọc chung cùng bạn bè (Read Party)"
								>
									<Users size={16} />
									<span>Đọc chung</span>
									{partyState && (
										<span className="reader-tool-badge">
											{partyState.members.length}
										</span>
									)}
								</button>
							)}

							<button
								type="button"
								className={`reader-tool-btn ${isSettingsOpen ? 'is-active' : ''}`}
								onClick={() => setIsSettingsOpen(true)}
								title="Cài đặt đọc truyện"
							>
								<SlidersHorizontal size={16} />
								<span>Cài đặt</span>
							</button>

							<button
								type="button"
								className={`reader-tool-btn reader-help-btn ${isHelpOpen ? 'is-active' : ''}`}
								onClick={() => setIsHelpOpen(true)}
								title="Hướng dẫn các tính năng trang đọc"
								aria-label="Hướng dẫn các tính năng trang đọc"
							>
								<HelpCircle size={16} />
							</button>
						</div>
					</div>
				)}
			</div>

			<div
				ref={readerContentRef}
				className={`reader-content ${isPartyGuest ? 'is-party-locked' : ''}`}
				onDoubleClick={() => {
					if (isUnlocked) setIsZenMode((prev) => !prev);
				}}
				title={isUnlocked ? 'Nhấp đúp để bật/tắt chế độ tập trung' : undefined}
			>
				{isUnlocked ? (
					readerSettings.readingMode === 'paged' ? (
						<div className="reader-paged-stage">
							{isLoading ? (
								<p style={{ color: 'white', padding: '2rem' }}>Đang tải ảnh...</p>
							) : chapterImages.length > 0 ? (
								<>
									<div
										className="reader-paged-frame"
										style={{
											maxWidth: `${(50 * readerSettings.imageWidthPercent) / 100}rem`,
											filter: readerFilterCss,
										}}
									>
										<button
											type="button"
											className="reader-paged-nav-zone left"
											onClick={() => jumpToPage(currentPage - 1)}
											disabled={isPartyGuest || currentPage <= 1}
											aria-label="Trang trước"
										/>
										<img
											src={chapterImages[currentPage - 1]}
											alt={`Trang ${currentPage}`}
											className="chapter-image"
										/>
										<button
											type="button"
											className="reader-paged-nav-zone right"
											onClick={() => jumpToPage(currentPage + 1)}
											disabled={
												isPartyGuest || currentPage >= chapterImages.length
											}
											aria-label="Trang sau"
										/>
										{!isZenMode &&
											(notesByPage[currentPage]?.length ?? 0) > 0 && (
												<aside
													className="reader-margin-notes"
													aria-label={`Ghi chú Trang ${currentPage}`}
												>
													{notesByPage[currentPage].map((note) => (
														<div
															key={note.id}
															className="reader-margin-note-card"
														>
															<div className="reader-margin-note-head">
																<span>
																	<StickyNote size={12} /> Trang{' '}
																	{note.pageNumber}
																</span>
																<button
																	type="button"
																	onClick={() =>
																		void handleDeleteNote(
																			note.id,
																		)
																	}
																	title="Xoá ghi chú"
																>
																	×
																</button>
															</div>
															<p className="reader-margin-note-body">
																{note.note}
															</p>
														</div>
													))}
												</aside>
											)}
									</div>

									<div className="reader-paged-controls">
										<button
											type="button"
											className="nav-button"
											onClick={() => jumpToPage(currentPage - 1)}
											disabled={isPartyGuest || currentPage <= 1}
										>
											<FiChevronLeft /> Trang trước
										</button>
										<span>
											Trang {currentPage} / {chapterImages.length}
										</span>
										<button
											type="button"
											className="nav-button"
											onClick={() => jumpToPage(currentPage + 1)}
											disabled={
												isPartyGuest || currentPage >= chapterImages.length
											}
										>
											Trang sau <FiChevronRight />
										</button>
									</div>
								</>
							) : (
								<p style={{ color: 'white', padding: '2rem' }}>
									Không tải được nội dung chương.
								</p>
							)}
						</div>
					) : (
						<div
							className="chapter-images-container"
							style={{
								transform: `scale(${scale})`,
								maxWidth: `${(50 * readerSettings.imageWidthPercent) / 100}rem`,
								filter: readerFilterCss,
							}}
							ref={containerRef}
						>
							{isLoading ? (
								<p style={{ color: 'white', padding: '2rem' }}>Đang tải ảnh...</p>
							) : (
								displayedImages.map((src, index) => {
									const pageNum = index + 1;
									const isLast = index === displayedImages.length - 1;
									const pageNotes = notesByPage[pageNum] || [];
									return (
										<div key={index} className="chapter-page-wrapper">
											<img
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
														pendingPartySyncRef.current &&
														pageNum <=
															pendingPartySyncRef.current.pageNumber
													) {
														alignGuestToPagePosition(
															pendingPartySyncRef.current.pageNumber,
															pendingPartySyncRef.current
																.pageProgress,
														);
													} else if (
														pendingScrollPageRef.current !== null &&
														pageNum <= pendingScrollPageRef.current
													) {
														scrollToPageNumber(
															pendingScrollPageRef.current,
														);
													}
												}}
											/>
											{!isZenMode &&
												scale <= 1.05 &&
												pageNotes.length > 0 && (
													<aside
														className="reader-margin-notes"
														aria-label={`Ghi chú Trang ${pageNum}`}
													>
														{pageNotes.map((note) => (
															<div
																key={note.id}
																className="reader-margin-note-card"
															>
																<div className="reader-margin-note-head">
																	<span>
																		<StickyNote size={12} />{' '}
																		Trang {note.pageNumber}
																	</span>
																	<button
																		type="button"
																		onClick={() =>
																			void handleDeleteNote(
																				note.id,
																			)
																		}
																		title="Xoá ghi chú"
																	>
																		×
																	</button>
																</div>
																<p className="reader-margin-note-body">
																	{note.note}
																</p>
															</div>
														))}
													</aside>
												)}
										</div>
									);
								})
							)}
							{!isLoading && chapterImages.length === 0 && (
								<p style={{ color: 'white', padding: '2rem' }}>
									Không tải được nội dung chương. (Bạn có thể F12 xem Console
									Log).
								</p>
							)}
						</div>
					)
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

			<div className={`reader-footer-bar ${isZenMode ? 'is-zen-hidden' : ''}`}>
				<button
					className="nav-button"
					onClick={() => goToChapter(Number(prevChapter!.chapterNumber))}
					disabled={
						isPartyGuest ||
						!prevChapter ||
						!(prevChapter.price === 0 || unlockedChapters.has(prevChapter.id))
					}
				>
					<FiChevronLeft /> Chương trước
				</button>

				{isUnlocked && chapterImages.length > 1 && (
					<div
						className="reader-page-scrubber"
						title={
							isPartyGuest
								? 'Đang đồng bộ theo Chủ phòng'
								: 'Kéo để nhảy nhanh tới trang bất kỳ'
						}
					>
						<span>T.{currentPage}</span>
						<input
							type="range"
							min={1}
							max={chapterImages.length}
							value={currentPage}
							disabled={isPartyGuest}
							onChange={(e) => jumpToPage(Number(e.target.value))}
						/>
						<span>{chapterImages.length}</span>
					</div>
				)}

				{!nextChapter ? (
					<button className="nav-button" disabled>
						Hết truyện
					</button>
				) : isNextChapterUnlocked ? (
					<button
						className="nav-button"
						disabled={isPartyGuest}
						onClick={() => goToChapter(Number(nextChapter.chapterNumber))}
					>
						Chương kế tiếp <FiChevronRight />
					</button>
				) : (
					<button
						className="nav-button unlock-next-btn"
						disabled={isPartyGuest}
						onClick={() => void handleUnlockAndNavigate()}
					>
						<FiLock style={{ marginRight: '0.25rem' }} />
						Mở khóa Chương {nextChapter.chapterNumber} ({nextChapter.price} Xu)
					</button>
				)}
			</div>

			{readerSettings.readingMode === 'vertical' && !isZenMode && (
				<div className="zoom-controls">
					<button onClick={zoomIn} className="zoom-btn" title="Phóng to">
						<img src={plusImage} alt="Phóng to" />
					</button>
					<button onClick={zoomOut} className="zoom-btn" title="Thu nhỏ">
						<img src={minusImage} alt="Thu nhỏ" />
					</button>
				</div>
			)}

			{/* Danmaku cảm xúc theo trang */}
			{isUnlocked && chapterImages.length > 0 && (
				<DanmakuOverlay
					enabled={readerSettings.danmakuEnabled}
					comicId={Number(comic.id)}
					chapterId={currentChapterData.id}
					currentPage={currentPage}
					chapterMessages={chapterMessages}
					onMessagePosted={(msg) =>
						setChapterMessages((prev) =>
							prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
						)
					}
				/>
			)}

			{/* Tin nhắn chat phòng đọc chung nổi vài giây rồi tự ẩn */}
			{ENABLE_READ_PARTY && partyState && floatingPartyChats.length > 0 && (
				<div className="reader-party-toast-stack" aria-live="polite">
					{floatingPartyChats.map((msg) => (
						<div key={msg.id} className="reader-party-toast-bubble">
							<span className="reader-party-toast-author">{msg.userName}</span>
							<span className="reader-party-toast-text">{msg.message}</span>
						</div>
					))}
				</div>
			)}

			{/* Hiệu ứng cảm xúc bay lên từ phòng Read Party */}
			{ENABLE_READ_PARTY && partyReactions.length > 0 && (
				<div className="reader-party-burst-stage" aria-hidden="true">
					{partyReactions.map((item) => (
						<div key={item.id} className="reader-party-burst-item">
							<span>{item.emoji}</span>
							<small>{item.userName}</small>
						</div>
					))}
				</div>
			)}

			{/* Các Drawer tiện ích */}
			<ReaderSettingsDrawer
				isOpen={isSettingsOpen}
				onClose={() => setIsSettingsOpen(false)}
				settings={readerSettings}
				onChange={handleSettingsChange}
				isAutoScrolling={isAutoScrolling}
				onToggleAutoScroll={() => setIsAutoScrolling((prev) => !prev)}
				isZenMode={isZenMode}
				onToggleZenMode={() => {
					setIsZenMode((prev) => !prev);
					setIsSettingsOpen(false);
				}}
			/>

			{ENABLE_READ_PARTY && (
				<ReadPartyDrawer
					isOpen={isPartyOpen}
					onClose={() => setIsPartyOpen(false)}
					partyState={partyState}
					isHost={isPartyHost}
					partyMessages={partyMessages}
					onCreateParty={handleCreateParty}
					onJoinParty={handleJoinParty}
					onLeaveParty={handleLeaveParty}
					onSendPartyChat={handleSendPartyChat}
					onSendReaction={handleSendPartyReaction}
				/>
			)}

			<ReaderNotesDrawer
				isOpen={isNotesOpen}
				onClose={() => setIsNotesOpen(false)}
				isAuthenticated={Boolean(currentUser)}
				onRequestLogin={openLoginRequest}
				currentPage={currentPage}
				chapterNumber={currentChapterData.chapterNumber}
				notes={chapterNotes}
				isLoading={isLoadingNotes}
				onAddNote={handleAddNote}
				onDeleteNote={handleDeleteNote}
				onJumpToPage={jumpToPage}
			/>

			<ReaderHelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

			{isUnlocked && (
				<div className="chapter-chat-wrapper">
					<ChapterChat
						comicId={Number(comic.id)}
						chapterId={currentChapterData.id}
						chapterNumber={currentChapterData.chapterNumber}
						currentPage={currentPage}
						onMessagesChange={setChapterMessages}
					/>
				</div>
			)}
		</>
	);
};

export default ReaderPage;
