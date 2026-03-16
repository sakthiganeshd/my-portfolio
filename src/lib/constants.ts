export const SITE = {
  name: "Sakthi",
  title: "Software Engineer & Creative",
  description:
    "Software Engineer at Aptean. Videographer, Photographer, and Content Creator. Building enterprise systems by day, telling visual stories by night.",
  url: "https://sakthi.dev",
  ogImage: "/og-image.png",
  email: "hello@sakthi.dev",
};

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Gallery", href: "/gallery" },
  { label: "Blog", href: "/blog" },
  { label: "Services", href: "/services" },
  { label: "Contact", href: "/contact" },
] as const;

export const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/sakthi", icon: "github" },
  { label: "Twitter / X", href: "https://x.com/sakthi", icon: "twitter" },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/sakthi",
    icon: "linkedin",
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@sakthi",
    icon: "youtube",
  },
  {
    label: "Instagram",
    href: "https://instagram.com/sakthi",
    icon: "instagram",
  },
] as const;

export const SERVICES = [
  {
    title: "Video Production",
    description:
      "Cinematic video editing, color grading, and motion graphics — from travel films and vlogs to brand content and commercial projects.",
    icon: "video",
  },
  {
    title: "Photography",
    description:
      "Travel, landscape, portrait, and event photography with professional post-processing. Capturing stories through a carefully crafted lens.",
    icon: "camera",
  },
  {
    title: "Content Creation",
    description:
      "End-to-end content strategy — scriptwriting, shooting, editing, and delivery. Optimized for YouTube, Instagram, and social media growth.",
    icon: "pen-tool",
  },
  {
    title: "Web Development",
    description:
      "Custom portfolio websites, landing pages, and web applications built with modern tools like Astro, React, and Tailwind CSS.",
    icon: "code",
  },
] as const;
