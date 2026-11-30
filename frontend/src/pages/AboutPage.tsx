import React, { useRef, useEffect, useLayoutEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
	motion,
	AnimatePresence,
	useScroll,
	useTransform,
	useInView,
	animate,
	useMotionValue,
	useMotionTemplate,
	type Variants,
} from 'framer-motion';
import {
	BookOpen,
	Users,
	Zap,
	Heart,
	Target,
	Globe,
	Star,
	Sparkles,
	ArrowRight,
} from 'lucide-react';
import logoDark from '../assets/images/logo.avif';
import logoLight from '../assets/images/logo_dark.avif';
import backgroundAboutUs from '../assets/images/background-aboutus.avif';
import '../assets/styles/AboutPage.css';
import bgDiscover from '../assets/images/bg-discover.avif';
import aboutusImage from '../assets/images/about1.avif';

const AnimatedCounter = ({
	from = 0,
	to,
	suffix = '',
}: {
	from?: number;
	to: number;
	suffix?: string;
}) => {
	const nodeRef = useRef<HTMLSpanElement>(null);
	const isInView = useInView(nodeRef, { once: true, margin: '-50px' });

	useEffect(() => {
		if (isInView) {
			const node = nodeRef.current;
			const controls = animate(from, to, {
				duration: 1,
				ease: [0.25, 0.1, 0.25, 1],
				onUpdate(value) {
					if (node) {
						node.textContent = Math.floor(value).toLocaleString('en-US') + suffix;
					}
				},
			});
			return () => controls.stop();
		}
	}, [from, to, isInView, suffix]);

	return (
		<span ref={nodeRef}>
			{from}
			{suffix}
		</span>
	);
};

const InViewAnimation: React.FC<{
	children: React.ReactNode;
	delay?: number;
	className?: string;
	direction?: 'up' | 'left' | 'right';
}> = ({ children, delay = 0, className = '', direction = 'up' }) => {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true, margin: '-10% 0px' });

	const variants: Variants = {
		hidden: {
			opacity: 0,
			y: direction === 'up' ? 50 : 0,
			x: direction === 'left' ? -50 : direction === 'right' ? 50 : 0,
			scale: 0.95,
		},
		visible: {
			opacity: 1,
			y: 0,
			x: 0,
			scale: 1,
			transition: {
				duration: 0.8,
				delay,
				ease: [0.22, 1, 0.36, 1] as const,
			},
		},
	};

	return (
		<motion.div
			ref={ref}
			initial="hidden"
			animate={isInView ? 'visible' : 'hidden'}
			variants={variants}
			className={`anim-wrapper ${className}`}
		>
			{children}
		</motion.div>
	);
};

const SpotlightCard: React.FC<{ children: React.ReactNode; className?: string }> = ({
	children,
	className = '',
}) => {
	const mouseX = useMotionValue(0);
	const mouseY = useMotionValue(0);

	function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
		const { left, top } = currentTarget.getBoundingClientRect();
		mouseX.set(clientX - left);
		mouseY.set(clientY - top);
	}

	return (
		<div className={`spotlight-card group ${className}`} onMouseMove={handleMouseMove}>
			<motion.div
				className="spotlight-overlay"
				style={{
					background: useMotionTemplate`
                        radial-gradient(
                          650px circle at ${mouseX}px ${mouseY}px,
                          rgba(59, 130, 246, 0.15),
                          transparent 80%
                        )
                    `,
				}}
			/>
			<div className="spotlight-content">{children}</div>
		</div>
	);
};

const Marquee = () => (
	<div className="marquee-container">
		<div className="marquee-content">
			{[...Array(10)].map((_, i) => (
				<span key={i} className="marquee-item">
					MANGA <Star size={14} fill="currentColor" /> MANHWA{' '}
					<Star size={14} fill="currentColor" /> COMICS{' '}
					<Star size={14} fill="currentColor" />
				</span>
			))}
		</div>
	</div>
);

const stats = [
	{ id: 1, label: 'Truyện Tranh', value: 10000, suffix: '+', icon: BookOpen },
	{ id: 2, label: 'Thành Viên', value: 150000, suffix: '+', icon: Users },
	{ id: 3, label: 'Tác Giả', value: 500, suffix: '+', icon: Zap },
	{ id: 4, label: 'Lượt Đọc', value: 10000000, suffix: '+', icon: Globe },
];

const coreValues = [
	{
		id: 'passion',
		number: '01',
		tag: 'Cảm xúc nguyên bản',
		title: 'Đam Mê',
		desc: 'Sống và thở cùng truyện tranh, mang đến cảm xúc chân thực.',
		detail:
			'Mỗi trang truyện là một thế giới riêng. Chúng tôi giữ trọn nhịp thở, độ sắc nét và cảm giác hồi hộp khi lật giở từng khung hình.',
		highlights: ['Đọc mượt từng khung hình', 'Giữ trọn tinh thần nguyên tác'],
		icon: Heart,
		accent: '#f43f5e',
		accentSoft: 'rgba(244, 63, 94, 0.14)',
	},
	{
		id: 'creativity',
		number: '02',
		tag: 'Bệ phóng tác giả',
		title: 'Sáng Tạo',
		desc: 'Không giới hạn tưởng tượng, bệ phóng cho tài năng trẻ.',
		detail:
			'Từ nét phác thảo đầu tiên đến bộ truyện hàng triệu lượt đọc, StoryVerse mở lối để các họa sĩ và biên kịch tự do kể câu chuyện của mình.',
		highlights: ['Tôn vinh truyện tranh Việt', 'Đồng hành cùng tác giả trẻ'],
		icon: Sparkles,
		accent: '#f59e0b',
		accentSoft: 'rgba(245, 158, 11, 0.14)',
	},
	{
		id: 'connection',
		number: '03',
		tag: 'Cộng đồng đồng điệu',
		title: 'Kết Nối',
		desc: 'Cộng đồng văn minh, chia sẻ đam mê không khoảng cách.',
		detail:
			'Nơi độc giả bàn luận tình tiết, gửi lời động viên trực tiếp đến tác giả và tìm thấy những người bạn chung gu truyện.',
		highlights: ['Thảo luận văn minh', 'Gắn kết tác giả & độc giả'],
		icon: Users,
		accent: '#3b82f6',
		accentSoft: 'rgba(59, 130, 246, 0.16)',
	},
	{
		id: 'quality',
		number: '04',
		tag: 'Chuẩn mực bản quyền',
		title: 'Chất Lượng',
		desc: 'Trải nghiệm đỉnh cao, bản quyền minh bạch.',
		detail:
			'Cam kết phát hành chính thống, tối ưu tốc độ tải trang và chăm chút từng chi tiết giao diện để việc đọc luôn trọn vẹn.',
		highlights: ['Bản quyền minh bạch', 'Trải nghiệm không gián đoạn'],
		icon: Target,
		accent: '#10b981',
		accentSoft: 'rgba(16, 185, 129, 0.14)',
	},
];

const ValueMotif: React.FC<{ id: string; color: string }> = ({ id, color }) => {
	const strokeProps = {
		stroke: color,
		strokeWidth: 1.25,
		fill: 'none',
		strokeLinecap: 'round' as const,
		strokeLinejoin: 'round' as const,
	};

	const pathTransition = {
		duration: 0.9,
		ease: [0.22, 1, 0.36, 1] as const,
	};

	return (
		<svg
			viewBox="0 0 220 220"
			className="value-motif-svg"
			aria-hidden="true"
		>
			{id === 'passion' && (
				<>
					<motion.circle
						cx="110"
						cy="110"
						r="82"
						{...strokeProps}
						strokeOpacity="0.22"
						strokeDasharray="4 6"
						initial={{ pathLength: 0, rotate: -20 }}
						animate={{ pathLength: 1, rotate: 0 }}
						transition={pathTransition}
					/>
					<motion.path
						d="M110 162 C68 134 46 106 46 78 C46 58 62 44 80 44 C94 44 104 52 110 62 C116 52 126 44 140 44 C158 44 174 58 174 78 C174 106 152 134 110 162 Z"
						{...strokeProps}
						strokeOpacity="0.55"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={pathTransition}
					/>
					<motion.path
						d="M110 140 C82 121 68 101 68 82 C68 70 77 61 88 61 C97 61 105 66 110 74 C115 66 123 61 132 61 C143 61 152 70 152 82 C152 101 138 121 110 140 Z"
						{...strokeProps}
						strokeOpacity="0.28"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={{ ...pathTransition, delay: 0.12 }}
					/>
				</>
			)}
			{id === 'creativity' && (
				<>
					<motion.rect
						x="38"
						y="38"
						width="144"
						height="144"
						rx="4"
						{...strokeProps}
						strokeOpacity="0.2"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={pathTransition}
					/>
					<motion.path
						d="M110 26 L124 96 L194 110 L124 124 L110 194 L96 124 L26 110 L96 96 Z"
						{...strokeProps}
						strokeOpacity="0.55"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={pathTransition}
					/>
					<motion.circle
						cx="110"
						cy="110"
						r="34"
						{...strokeProps}
						strokeOpacity="0.32"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={{ ...pathTransition, delay: 0.14 }}
					/>
				</>
			)}
			{id === 'connection' && (
				<>
					<motion.circle
						cx="84"
						cy="92"
						r="54"
						{...strokeProps}
						strokeOpacity="0.48"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={pathTransition}
					/>
					<motion.circle
						cx="136"
						cy="92"
						r="54"
						{...strokeProps}
						strokeOpacity="0.48"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={{ ...pathTransition, delay: 0.1 }}
					/>
					<motion.circle
						cx="110"
						cy="134"
						r="54"
						{...strokeProps}
						strokeOpacity="0.3"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={{ ...pathTransition, delay: 0.18 }}
					/>
				</>
			)}
			{id === 'quality' && (
				<>
					<motion.polygon
						points="110,24 186,68 186,152 110,196 34,152 34,68"
						{...strokeProps}
						strokeOpacity="0.48"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={pathTransition}
					/>
					<motion.polygon
						points="110,50 162,80 162,140 110,170 58,140 58,80"
						{...strokeProps}
						strokeOpacity="0.28"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={{ ...pathTransition, delay: 0.12 }}
					/>
					<motion.path
						d="M84 112 L102 130 L138 92"
						{...strokeProps}
						strokeWidth="2"
						strokeOpacity="0.7"
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={{ ...pathTransition, delay: 0.2 }}
					/>
				</>
			)}
		</svg>
	);
};

const CoreValuesSection: React.FC = () => {
	const [activeIndex, setActiveIndex] = useState(0);
	const [isPaused, setIsPaused] = useState(false);
	const sectionRef = useRef<HTMLElement>(null);
	const isInView = useInView(sectionRef, { once: true, margin: '-10% 0px' });

	useEffect(() => {
		if (isPaused) return;
		const timer = window.setInterval(() => {
			setActiveIndex((prev) => (prev + 1) % coreValues.length);
		}, 5500);
		return () => window.clearInterval(timer);
	}, [isPaused]);

	const activeValue = coreValues[activeIndex];
	const ActiveIcon = activeValue.icon;

	return (
		<section
			ref={sectionRef}
			className="values-section"
			onMouseEnter={() => setIsPaused(true)}
			onMouseLeave={() => setIsPaused(false)}
		>
			<div className="section-container">
				<motion.div
					className="values-editorial-header"
					initial={{ opacity: 0, y: 32 }}
					animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
					transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
				>
					<div className="values-header-left">
						<span className="values-eyebrow">
							<span className="values-eyebrow-line" />
							Triết lý StoryVerse
						</span>
						<h2 className="values-title">
							Giá Trị <span className="values-title-accent">Cốt Lõi</span>
						</h2>
					</div>
					
				</motion.div>

				<div className="values-stage">
					<div className="values-index-list" role="tablist" aria-label="Giá trị cốt lõi">
						{coreValues.map((item, idx) => {
							const isActive = idx === activeIndex;
							return (
								<motion.button
									key={item.id}
									type="button"
									role="tab"
									aria-selected={isActive}
									className={`value-row ${isActive ? 'is-active' : ''}`}
									style={
										{
											'--value-accent': item.accent,
											'--value-accent-soft': item.accentSoft,
										} as React.CSSProperties
									}
									onClick={() => setActiveIndex(idx)}
									onMouseEnter={() => setActiveIndex(idx)}
									onFocus={() => setActiveIndex(idx)}
									initial={{ opacity: 0, x: -24 }}
									animate={
										isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }
									}
									transition={{
										duration: 0.65,
										delay: 0.1 + idx * 0.08,
										ease: [0.22, 1, 0.36, 1],
									}}
								>
									{isActive && (
										<motion.div
											layoutId="activeValueBackdrop"
											className="value-row-active-bg"
											transition={{
												type: 'spring',
												stiffness: 340,
												damping: 32,
											}}
										/>
									)}
									{isActive && (
										<motion.span
											layoutId="activeValueBar"
											className="value-row-active-bar"
											style={{ backgroundColor: item.accent }}
											transition={{
												type: 'spring',
												stiffness: 380,
												damping: 32,
											}}
										/>
									)}

									<div className="value-row-inner">
										<span className="value-row-number">{item.number}</span>
										<div className="value-row-body">
											<div className="value-row-top">
												<h3 className="value-row-title">{item.title}</h3>
												<span className="value-row-tag">{item.tag}</span>
											</div>
											<p className="value-row-desc">{item.desc}</p>
										</div>
										<span className="value-row-arrow" aria-hidden="true">
											<ArrowRight size={18} strokeWidth={1.75} />
										</span>
									</div>
								</motion.button>
							);
						})}
					</div>

					<motion.div
						className="values-showcase-wrap"
						initial={{ opacity: 0, y: 28 }}
						animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
						transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
					>
						<div
							className="values-showcase-panel"
							style={
								{
									'--active-accent': activeValue.accent,
									'--active-accent-soft': activeValue.accentSoft,
								} as React.CSSProperties
							}
						>
							<div className="values-showcase-halftone" aria-hidden="true" />
							<motion.div
								className="values-showcase-glow"
								animate={{ backgroundColor: activeValue.accent }}
								transition={{ duration: 0.65, ease: 'easeOut' }}
								aria-hidden="true"
							/>

							<div className="values-showcase-topbar">
								<span className="values-showcase-chapter">
									CHƯƠNG {activeValue.number} / 04
								</span>
								<div className="values-showcase-dots" aria-hidden="true">
									{coreValues.map((item, idx) => (
										<span
											key={item.id}
											className={`values-dot ${idx === activeIndex ? 'is-active' : ''}`}
											style={
												idx === activeIndex
													? { backgroundColor: activeValue.accent }
													: undefined
											}
										/>
									))}
								</div>
							</div>

							<AnimatePresence mode="wait">
								<motion.div
									key={activeValue.id}
									className="values-showcase-body"
									initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
									animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
									exit={{ opacity: 0, y: -14, filter: 'blur(4px)' }}
									transition={{
										duration: 0.42,
										ease: [0.22, 1, 0.36, 1],
									}}
								>
									<div className="values-showcase-visual">
										<span
											className="values-showcase-watermark"
											aria-hidden="true"
										>
											{activeValue.number}
										</span>
										<ValueMotif
											id={activeValue.id}
											color={activeValue.accent}
										/>
									</div>

									<div className="values-showcase-badge">
										<ActiveIcon size={16} strokeWidth={1.8} />
										<span>{activeValue.tag}</span>
									</div>

									<h3 className="values-showcase-heading">{activeValue.title}</h3>
									<p className="values-showcase-lead">{activeValue.desc}</p>
									<p className="values-showcase-detail">{activeValue.detail}</p>

									<ul className="values-showcase-pillars">
										{activeValue.highlights.map((point) => (
											<li key={point} className="values-pillar-item">
												<span className="values-pillar-dot" />
												<span>{point}</span>
											</li>
										))}
									</ul>
								</motion.div>
							</AnimatePresence>

							<div className="values-showcase-progress-track" aria-hidden="true">
								<motion.div
									key={`${activeValue.id}-${isPaused ? 'paused' : 'run'}`}
									className="values-showcase-progress-fill"
									style={{ backgroundColor: activeValue.accent }}
									initial={{ scaleX: 0 }}
									animate={{ scaleX: isPaused ? 0.35 : 1 }}
									transition={{
										duration: isPaused ? 0.35 : 5.5,
										ease: isPaused ? 'easeOut' : 'linear',
									}}
								/>
							</div>
						</div>
					</motion.div>
				</div>
			</div>
		</section>
	);
};

const AboutPage: React.FC = () => {
	const heroRef = useRef(null);
	const { scrollYProgress } = useScroll({
		target: heroRef,
		offset: ['start start', 'end start'],
	});
	const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '40%']);
	const textY = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
	const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

	useLayoutEffect(() => {
		const savedTheme = document.documentElement.getAttribute('data-theme');

		document.documentElement.setAttribute('data-theme', 'night');
		document.body.classList.add('about-page-active');

		return () => {
			if (savedTheme) {
				document.documentElement.setAttribute('data-theme', savedTheme);
			} else {
				document.documentElement.removeAttribute('data-theme');
			}
			document.body.classList.remove('about-page-active');
		};
	}, []);

	return (
		<div className="about-page-wrapper">
			<div className="hero-section" ref={heroRef}>
				<motion.div
					className="hero-bg-image"
					style={{
						backgroundImage: `url(${backgroundAboutUs})`,
						y: heroY,
					}}
				/>
				<div className="hero-particles" />
				<div className="hero-bg-overlay" />

				<motion.div style={{ y: textY, opacity }} className="hero-content">
					<div className="hero-logo-wrapper">
						<img
							src={logoLight}
							alt="StoryVerse Logo"
							className="logo-image logo-for-light"
						/>
						<img
							src={logoDark}
							alt="StoryVerse Logo"
							className="logo-image logo-for-dark"
						/>
					</div>

					<h1 className="hero-title">
						<span className="hero-title-top">Vũ Trụ</span>
						<span className="hero-title-main">Truyện Tranh</span>
					</h1>
					<p className="hero-subtitle">
						Nơi những câu chuyện chạm đến{' '}
						<span className="highlight-text">trái tim</span> và cảm xúc được{' '}
						<span className="highlight-text">thăng hoa</span>.
					</p>
				</motion.div>

				<div className="scroll-indicator-wrapper">
					<div className="scroll-indicator">
						<div className="scroll-dot"></div>
					</div>
				</div>
			</div>

			<Marquee />

			<div className="main-content-wrapper">
				{}
				<section className="story-section">
					<div className="section-container">
						<div className="story-grid">
							<InViewAnimation direction="left" className="story-content-box">
								<h2 className="section-heading">
									Câu Chuyện <br />{' '}
									<span className="text-primary">Của Chúng Tôi</span>
								</h2>
								<div className="story-divider"></div>
								<p className="story-text">
									<strong>StoryVerse</strong> không chỉ là một website, đó là{' '}
									<span className="text-highlight">giấc mơ</span> của những con
									người yêu truyện tranh. Khởi đầu từ niềm tin rằng truyện tranh
									Việt cần một vị thế xứng đáng trên bản đồ thế giới.
								</p>
								<p className="story-text">
									Chúng tôi kiến tạo một không gian nơi bản quyền được tôn trọng,
									tác giả được vinh danh, và độc giả được đắm chìm trong những
									trải nghiệm đọc mượt mà nhất.
								</p>
							</InViewAnimation>

							<InViewAnimation direction="right" delay={0.2}>
								<div className="story-image-container">
									<div className="story-image-glow-bg"></div>
									<img
										src={aboutusImage}
										alt="Comic Workspace"
										className="story-image"
									/>
								</div>
							</InViewAnimation>
						</div>
					</div>
				</section>

				<section className="stats-section">
					<div className="section-container">
						<div className="stats-grid">
							{stats.map((stat, index) => (
								<InViewAnimation key={stat.id} delay={index * 0.1}>
									<SpotlightCard className="stat-card">
										<div className="stat-icon-wrapper">
											<stat.icon size={32} />
										</div>
										<h3 className="stat-value">
											<AnimatedCounter to={stat.value} suffix={stat.suffix} />
										</h3>
										<p className="stat-label">{stat.label}</p>
									</SpotlightCard>
								</InViewAnimation>
							))}
						</div>
					</div>
				</section>

				{}

				<CoreValuesSection />

				{}
				<section className="cta-section">
					<div className="section-container">
						<InViewAnimation>
							<div
								className="cta-box group"
								style={{ backgroundImage: `url(${bgDiscover})` }}
							>
								<div className="cta-overlay"></div>
								<div className="cta-content">
									<h2 className="cta-title">Sẵn sàng khám phá thế giới mới?</h2>
									<p className="cta-subtitle">
										Tham gia cộng đồng StoryVerse ngay hôm nay để mở khóa hàng
										ngàn bộ truyện tranh độc quyền.
									</p>
									<Link to="/" className="cta-button">
										Khám Phá Ngay
									</Link>
								</div>
							</div>
						</InViewAnimation>
					</div>
				</section>
			</div>
		</div>
	);
};

export default AboutPage;
