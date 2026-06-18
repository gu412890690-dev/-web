import React, { useState, useEffect, useRef } from "react";
import { useSpring, useScroll, motion, AnimatePresence } from "motion/react";
import { Menu, ArrowUpRight, Instagram, Twitter, Github, Mail, Sparkles, ChevronUp, ChevronLeft, ChevronRight } from "lucide-react";

// Nav interface
interface NavLink {
  label: string;
  href: string;
}

// Project structure
interface Project {
  id: string;
  title: string;
  category: string;
  image: string;
  size: "tall" | "wide" | "square";
}

// Project list replicated from the original bundle
const projects: Project[] = [
  {
    id: "01",
    title: "幻影智能腕表",
    category: "产品设计 / AI赋能",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop",
    size: "tall"
  },
  {
    id: "02",
    title: "空间音频系统",
    category: "动效设计",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000&auto=format&fit=crop",
    size: "wide"
  },
  {
    id: "03",
    title: "极简主义中心",
    category: "场景还原",
    image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?q=80&w=1000&auto=format&fit=crop",
    size: "square"
  },
  {
    id: "04",
    title: "灵动视觉标识",
    category: "品牌重塑",
    image: "https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=1000&auto=format&fit=crop",
    size: "tall"
  },
  {
    id: "05",
    title: "数字地平线",
    category: "全链路 UX/UI",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop",
    size: "square"
  }
];

// Interactive background canvas component
function CanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let designItems: DesignItem[] = [];
    const mouse = { x: -1000, y: -1000 };

    // Particle item class
    class DesignItem {
      x: number;
      y: number;
      size: number;
      rotation: number;
      rotationSpeed: number;
      type: "crosshair" | "circle" | "square";
      opacity: number;

      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.size = Math.random() * 40 + 20;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        
        const types: ("crosshair" | "circle" | "square")[] = ["crosshair", "circle", "square"];
        this.type = types[Math.floor(Math.random() * types.length)];
        this.opacity = Math.random() * 0.12 + 0.03;
      }

      update() {
        this.rotation += this.rotationSpeed;
        this.y -= 0.15; // Floating upwards slowly
        if (this.y < -this.size) {
          this.y = canvas!.height + this.size;
          this.x = Math.random() * canvas!.width;
        }
      }

      draw() {
        if (!ctx) return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.strokeStyle = `rgba(0, 0, 0, ${this.opacity})`;
        ctx.lineWidth = 0.8;

        if (this.type === "crosshair") {
          ctx.beginPath();
          ctx.moveTo(-this.size / 2, 0);
          ctx.lineTo(this.size / 2, 0);
          ctx.moveTo(0, -this.size / 2);
          ctx.lineTo(0, this.size / 2);
          ctx.stroke();
          ctx.strokeRect(-this.size / 4, -this.size / 4, this.size / 2, this.size / 2);
        } else if (this.type === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
          ctx.setLineDash([4, 4]);
          ctx.stroke();
        } else {
          ctx.strokeRect(-this.size / 2, -this.size / 2, this.size, this.size);
          ctx.beginPath();
          ctx.moveTo(-this.size / 2, -this.size / 2);
          ctx.lineTo(-this.size / 4, -this.size / 4);
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    // Connective network particles
    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;

      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.size = Math.random() * 1.5 + 0.4;
        this.speedX = Math.random() * 0.4 - 0.2;
        this.speedY = Math.random() * 0.4 - 0.2;
        this.opacity = Math.random() * 0.25 + 0.05;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > canvas!.width) this.x = 0;
        else if (this.x < 0) this.x = canvas!.width;

        if (this.y > canvas!.height) this.y = 0;
        else if (this.y < 0) this.y = canvas!.height;

        // Mouse attraction/repulsion slightly
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          const force = (150 - dist) / 150;
          this.x -= dx * force * 0.02;
          this.y -= dy * force * 0.02;
        }
      }

      draw() {
        if (!ctx) return;
        ctx.fillStyle = `rgba(0, 0, 0, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = [];
      designItems = [];

      const quantity = Math.floor((canvas.width * canvas.height) / 15000);
      for (let i = 0; i < quantity; i++) {
        particles.push(new Particle());
      }
      for (let i = 0; i < 6; i++) {
        designItems.push(new DesignItem());
      }
    };

    // Render thin grid background
    let timeShift = 0;
    const drawGrid = () => {
      if (!ctx) return;
      ctx.strokeStyle = "rgba(0, 0, 0, 0.015)";
      ctx.lineWidth = 0.5;

      const gridSize = 60;
      timeShift = (timeShift + 0.18) % gridSize;

      for (let x = -gridSize + timeShift; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = -gridSize + timeShift; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    };

    // Render modern horizontal radar scanner bar
    let scanBarY = 0;
    const drawScanBar = () => {
      if (!ctx) return;
      scanBarY = (scanBarY + 1.2) % canvas.height;

      const gradient = ctx.createLinearGradient(0, scanBarY - 60, 0, scanBarY);
      gradient.addColorStop(0, "transparent");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0.01)");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, scanBarY - 60, canvas.width, 60);

      ctx.strokeStyle = "rgba(0, 0, 0, 0.03)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, scanBarY);
      ctx.lineTo(canvas.width, scanBarY);
      ctx.stroke();
    };

    // Game loop
    const animate = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drawGrid();
      drawScanBar();

      // Render floating symbols
      for (let i = 0; i < designItems.length; i++) {
        designItems[i].update();
        designItems[i].draw();
      }

      // Render dots and link them with lines
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 110) {
            ctx.strokeStyle = `rgba(0, 0, 0, ${0.04 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleResize = () => {
      init();
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("resize", handleResize);
    
    init();
    animate();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0 pointer-events-none opacity-40"
    />
  );
}

// Navigation Bar Component
function Nav() {
  const links: NavLink[] = [
    { label: "核心价值观", href: "#values" },
    { label: "产品库", href: "#products" },
    { label: "品牌形象", href: "#brand" },
    { label: "联系我们", href: "#contact" }
  ];

  const valueToSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 w-full z-50 px-6 py-6 md:px-12 md:py-8 flex justify-between items-center bg-white/80 backdrop-blur-md border-b border-zinc-100"
    >
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <span className="font-display font-medium text-lg md:text-xl tracking-tight text-zinc-900 select-none">
          新婴派对
        </span>
      </div>

      <div className="flex gap-4 md:gap-12 items-center">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={(e) => valueToSmoothScroll(e, link.href)}
            className="text-xs md:text-sm font-medium tracking-widest text-zinc-400 hover:text-zinc-900 transition-colors duration-300 uppercase"
          >
            {link.label}
          </a>
        ))}
        <button className="w-8 h-8 md:w-10 md:h-10 rounded-sm border border-zinc-200 flex items-center justify-center hover:bg-zinc-900 hover:text-white hover:border-zinc-900 text-zinc-500 transition-all duration-350">
          <Menu size={16} />
        </button>
      </div>
    </motion.nav>
  );
}

// Hero carousel slides
const heroSlides = [
  {
    id: "01",
    subtitle: "Brand Core / 品牌探索",
    titleLine1: "线上派对",
    titleLine2: "重塑体验 融合战略",
    description: "重塑数字体验。通过有温度的设计与硬核AI技术，为未来数字世界构建无限可能。",
    btnText: "产品库",
    actionId: "#products",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
    conceptText: "Concept_R01"
  },
  {
    id: "02",
    subtitle: "Aesthetics / 极致理念",
    titleLine1: "极简学说",
    titleLine2: "智慧新范式",
    description: "我们相信少即是多，它不是空无一物，而是将多余的部分剥离，呈现出事物最核心、最智慧的光芒。",
    btnText: "核心价值观",
    actionId: "#values",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1200&auto=format&fit=crop",
    conceptText: "Design_M02"
  }
];

// Hero Section Component
function HeroSection() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % 2);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrent((prev) => (prev - 1 + 2) % 2);
  };

  const handleNext = () => {
    setCurrent((prev) => (prev + 1) % 2);
  };

  const slide = heroSlides[current];

  return (
    <section className="relative min-h-screen flex flex-col justify-end px-6 md:px-12 pb-24 overflow-hidden pt-36 bg-white border-b border-zinc-100">
      <CanvasBackground />

      {/* Floating high-contrast clean subtle background images for beautiful minimalistic depth */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.08, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full bg-cover bg-center grayscale"
            style={{ backgroundImage: `url(${slide.image})` }}
          />
        </AnimatePresence>
      </div>

      {/* Extreme back giant overlay layout titles */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full flex flex-col items-center pointer-events-none opacity-[0.03] select-none text-center">
        <span className="font-display font-black text-[18vw] leading-none text-outline uppercase tracking-tighter text-zinc-900">
          {current === 0 ? "INTELLIGENT" : "MINIMALIST"}
        </span>
        <span className="font-display font-black text-[18vw] leading-none uppercase tracking-tighter text-zinc-900 text-outline">
          {current === 0 ? "CRAFT" : "AESTHETICS"}
        </span>
      </div>

      {/* Main text rows */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex-1 flex flex-col justify-end">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -80 }}
            transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end w-full"
          >
            <div className="md:col-span-9 space-y-4">
              <motion.span
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-xs uppercase tracking-[0.2em] text-[#1A1A1A] block font-medium"
              >
                {slide.subtitle}
              </motion.span>
              
              <motion.h1
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-[clamp(2.5rem,10vw,7.5rem)] font-display font-black leading-[1.05] tracking-tighter uppercase text-balance text-zinc-900"
              >
                {slide.titleLine1} <br />
                <span className="text-zinc-405 hover:text-zinc-900 transition-colors duration-400">
                  {slide.titleLine2}
                </span>
              </motion.h1>
            </div>

            <div className="md:col-span-3 flex flex-col items-start md:items-end gap-8 md:gap-12">
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="text-base md:text-lg font-light leading-relaxed max-w-sm text-zinc-500 md:text-right text-balance"
              >
                {slide.description}
              </motion.p>

              <div className="flex gap-4 items-center w-full md:justify-end">
                {/* Concept mark to match visual guidelines */}
                <span className="text-[10px] font-mono tracking-[0.2em] text-zinc-300 mr-2 border-b border-dashed border-zinc-200 pb-1 uppercase font-medium">
                  {slide.conceptText}
                </span>

                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                  onClick={() => {
                    const el = document.querySelector(slide.actionId);
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-16 h-16 md:w-20 md:h-20 rounded-sm border border-zinc-200 bg-zinc-50/50 flex items-center justify-center group hover:border-zinc-900 hover:bg-[#1A1A1A] transition-all duration-350 cursor-pointer"
                >
                  <ArrowUpRight
                    className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300 text-zinc-650 group-hover:text-white"
                    size={24}
                  />
                </motion.div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel indicators & arrows */}
        <div className="relative z-20 flex justify-between items-center mt-12 pt-6 border-t border-zinc-100 w-full">
          {/* Progress / Fraction Indicator */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold font-display tracking-tight text-zinc-900">
              {slide.id}
            </span>
            <div className="h-[2px] w-16 bg-zinc-100 overflow-hidden relative">
              <motion.div
                key={current}
                initial={{ left: "-100%" }}
                animate={{ left: "0%" }}
                transition={{ duration: 6.5, ease: "linear" }}
                className="absolute top-0 bottom-0 left-0 right-0 bg-zinc-950"
              />
            </div>
            <span className="text-xs font-mono tracking-[0.1em] text-zinc-350">
              02
            </span>
          </div>

          {/* Quick manual selection dots */}
          <div className="flex gap-2.5">
            <button
              onClick={() => setCurrent(0)}
              className={`w-2.5 h-1.5 transition-all duration-300 ${current === 0 ? "bg-zinc-950 w-6" : "bg-zinc-200"}`}
              aria-label="Slide 1"
            />
            <button
              onClick={() => setCurrent(1)}
              className={`w-2.5 h-1.5 transition-all duration-300 ${current === 1 ? "bg-zinc-950 w-6" : "bg-zinc-200"}`}
              aria-label="Slide 2"
            />
          </div>

          {/* Controls arrows */}
          <div className="flex gap-2">
            <button
              onClick={handlePrev}
              className="w-10 h-10 border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white transition-all duration-300 flex items-center justify-center text-zinc-500 rounded-sm"
              aria-label="Previous slide"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={handleNext}
              className="w-10 h-10 border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white transition-all duration-300 flex items-center justify-center text-zinc-500 rounded-sm"
              aria-label="Next slide"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Vertical scroll hints */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-24 right-8 text-[9px] uppercase tracking-[0.25em] font-mono text-zinc-400 flex items-center gap-3 rotate-90 origin-right translate-y-12 whitespace-nowrap z-20"
      >
        向下滚动 探索更多
        <div className="w-12 h-px bg-zinc-200" />
      </motion.div>
    </section>
  );
}

// Portfolio Section Component (Bento Grid)
function PortfolioSection() {
  return (
    <section id="products" className="py-24 md:py-36 px-6 md:px-12 relative z-10 bg-white border-b border-zinc-100">
      <div className="max-w-7xl mx-auto">
        {/* Row 1 header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 md:mb-24 gap-8">
          <div className="space-y-4">
            <span className="font-mono text-xs uppercase tracking-widest text-[#1A1A1A]">
              产品库 / PRODUCT BASE
            </span>
            <h2 className="text-4xl md:text-7xl font-bold tracking-tighter text-zinc-900">
              设计驱动 <br className="hidden md:block"/>
              构筑温馨前沿
            </h2>
          </div>
          <p className="max-w-sm text-zinc-500 font-light leading-relaxed text-sm md:text-base">
            一系列旨在打破时间与空间边界的极简智能产品，承载科技魅力与人人性化的感性体验。
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
          {projects.map((project, index) => {
            const sizeClass =
              project.size === "tall"
                ? "md:col-span-6 aspect-[4/5]"
                : project.size === "wide"
                ? "md:col-span-12 aspect-[16/7]"
                : "md:col-span-6 aspect-square";

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`group relative overflow-hidden bg-white border border-zinc-100 p-8 md:p-10 flex flex-col justify-between hover:bg-zinc-50/50 transition-all duration-500 ${sizeClass}`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-4xl font-light text-zinc-200 group-hover:text-zinc-450 transition-colors font-display">
                    {project.id}
                  </span>
                  {index === 0 && (
                    <span className="text-[10px] bg-zinc-900 text-white px-2.5 py-1 uppercase tracking-widest font-mono">
                      Featured
                    </span>
                  )}
                </div>

                <div className="relative flex-1 bg-zinc-50/50 rounded-sm overflow-hidden flex items-center justify-center my-6 border border-zinc-100 p-4 min-h-[220px]">
                  <img
                    src={project.image}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-all duration-[1200ms] grayscale group-hover:grayscale-0 opacity-80 group-hover:opacity-100 group-hover:scale-105"
                  />
                </div>

                <div className="pt-2">
                  <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-1.5 text-zinc-900">
                    {project.title}
                  </h3>
                  <p className="text-xs text-zinc-405 uppercase tracking-widest font-mono">
                    {project.category}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// Studio philosophy section
function PhilosophySection() {
  return (
    <section id="values" className="py-24 md:py-36 px-6 md:px-12 bg-zinc-50/80 relative border-y border-zinc-100">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12 md:gap-24 items-center">
        <div className="flex-1 space-y-6">
          <span className="font-mono text-xs uppercase tracking-widest text-[#1A1A1A]">
            核心价值观 / VALUES
          </span>
          <h2 className="text-3xl md:text-6xl font-light leading-tight text-zinc-900 tracking-tight">
            我们相信 <span className="text-[#1A1A1A] font-medium border-b border-[#1A1A1A] pb-0.5">温度</span> 与 <span className="font-semibold text-zinc-900 italic">探索</span> 是连接每一个快乐瞬间的最佳纽带。
          </h2>
        </div>
        <div className="flex-1">
          <p className="text-lg md:text-xl text-zinc-500 font-light leading-relaxed">
            依托于前沿交互体验与温馨精致的质感设计，新婴派对致力于在繁冗的生活中重塑家庭、陪伴与聚会的无限乐趣。我们始终探求更有温度的双向链接、更懂人心的智能陪伴和更纯粹的欢聚空间。
            <span className="text-zinc-900 font-medium block mt-4">新婴派对，始终站在审美进化与温馨体验的最前沿。</span>
          </p>
        </div>
      </div>
    </section>
  );
}

// Brand Image Section Component
function BrandImageSection() {
  const brandAssets = [
    {
      title: "色彩感知与视觉美学",
      desc: "温和宁静的天然原色调，配合极简流畅线条，传递安全、天然、亲密无间的品牌底蕴。",
      image: "https://images.unsplash.com/photo-1515488042361-404e9250afef?q=80&w=1000&auto=format&fit=crop"
    },
    {
      title: "人机和谐交互系统",
      desc: "摒弃繁琐，通过AI智慧感应与亲密手势交互，赋予智能硬件呼吸般自然顺畅的生命力。",
      image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1000&auto=format&fit=crop"
    }
  ];

  return (
    <section id="brand" className="py-24 md:py-36 px-6 md:px-12 bg-white relative z-10 border-b border-zinc-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start mb-16 md:mb-20 gap-8">
          <div className="space-y-4">
            <span className="font-mono text-xs uppercase tracking-widest text-[#1A1A1A]">
              品牌形象 / BRAND IDENTITY
            </span>
            <h2 className="text-4xl md:text-7xl font-bold tracking-tighter text-zinc-900 leading-none">
              至纯。至温。 <br className="hidden md:block"/>
              构筑灵动感官。
            </h2>
          </div>
          <div className="max-w-md">
            <p className="text-zinc-500 font-light leading-relaxed text-sm md:text-base">
              新婴派对的品牌形象不仅仅是符号，更是美学与品质的象征。我们通过极具质感的多维感官语言，传达温暖不失前卫、亲密而不冗余的现代生活格调。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
          {brandAssets.map((asset, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="group space-y-6"
            >
              <div className="aspect-[16/10] overflow-hidden bg-zinc-100 border border-zinc-100 rounded-sm">
                <img
                  src={asset.image}
                  alt={asset.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale transition-transform duration-700 ease-out group-hover:scale-105 group-hover:grayscale-0"
                />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-zinc-900">
                {asset.title}
              </h3>
              <p className="text-zinc-500 font-light leading-relaxed text-sm md:text-base">
                {asset.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Contact/Footer Component
function Contact() {
  const socialIcons = [Instagram, Twitter, Github];

  return (
    <footer id="contact" className="py-24 md:py-36 px-6 md:px-12 border-t border-zinc-100 bg-white relative text-zinc-900">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-24">
          
          {/* Column 1 - CTA heading */}
          <div className="space-y-12">
            <h2 className="text-5xl md:text-8xl font-bold tracking-tighter leading-none text-zinc-900">
              让我们 <br />
              <span className="text-orange-500 uppercase">创造</span> <br className="md:hidden" /> 惊艳 <br />
              之作。
            </h2>
            <div className="flex gap-6 items-center">
              {socialIcons.map((Icon, idx) => (
                <motion.a
                  key={idx}
                  href="#"
                  whileHover={{ scale: 1.15, color: "#1A1A1A" }}
                  className="text-zinc-400 hover:text-zinc-900 transition-colors"
                >
                  <Icon size={22} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Column 2 - text inputs/details */}
          <div className="flex flex-col justify-between items-start md:items-end text-left md:text-right space-y-12 md:space-y-0">
            <div className="space-y-4 w-full">
              <span className="font-mono text-xs uppercase tracking-widest text-zinc-400 block">
                联系我们 EMAIL
              </span>
              <a
                href="mailto:gu412890690@gmail.com"
                className="block text-2xl md:text-5xl font-display font-light hover:text-zinc-900 transition-colors break-words text-zinc-900"
              >
                jingge-ai.studio
              </a>
            </div>

            <div className="space-y-2 w-full md:mt-12">
              <span className="font-mono text-[10px] uppercase opacity-40 block tracking-widest text-[#1A1A1A]">
                办公地点 OFFICE
              </span>
              <p className="text-sm font-light text-zinc-500">
                北京 & 东京 / 全球数字化协作
              </p>
            </div>

            {/* Scrolling top row */}
            <div className="w-full flex justify-between items-end pt-12 border-t border-zinc-100 mt-12">

              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="w-12 h-12 rounded-sm border border-zinc-200 flex items-center justify-center hover:bg-zinc-900 hover:border-zinc-900 hover:text-white transition-all duration-300 group text-zinc-400"
              >
                <ChevronUp className="text-zinc-400 group-hover:text-white transition-colors" size={18} />
              </motion.button>
            </div>

          </div>
        </div>
      </div>
    </footer>
  );
}

// Parent App Shell Component
export default function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className="relative overflow-x-hidden selection:bg-zinc-900 selection:text-white min-h-screen bg-white text-zinc-900">
      {/* Top micro progress tracking line */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-zinc-900 z-[100] origin-left"
        style={{ scaleX }}
      />

      {/* Navigation elements */}
      <Nav />

      {/* Content grid */}
      <main>
        <HeroSection />
        <PhilosophySection />
        <PortfolioSection />
        <BrandImageSection />
      </main>

      {/* Footer components */}
      <Contact />

      {/* Cosmic grain overlay element */}
      <div className="fixed inset-0 pointer-events-none z-[80] opacity-[0.015] noise-overlay mix-blend-overlay" />
    </div>
  );
}
