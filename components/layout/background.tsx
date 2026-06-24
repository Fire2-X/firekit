"use client";

import { motion, useReducedMotion } from "framer-motion";

const auroraLayers = [
  {
    className:
      "left-[-18%] top-[-14%] h-[48rem] w-[48rem] bg-cyan-400/28 dark:bg-cyan-400/18",
    animate: {
      x: ["0%", "11%", "4%", "0%"],
      y: ["0%", "8%", "-5%", "0%"],
      rotate: [0, 8, -6, 0],
      scale: [1, 1.08, 0.96, 1],
    },
    duration: 20,
  },
  {
    className:
      "right-[-20%] top-[4%] h-[44rem] w-[44rem] bg-fuchsia-400/24 dark:bg-fuchsia-400/16",
    animate: {
      x: ["0%", "-10%", "-3%", "0%"],
      y: ["0%", "-7%", "6%", "0%"],
      rotate: [0, -10, 7, 0],
      scale: [1, 0.95, 1.1, 1],
    },
    duration: 24,
  },
  {
    className:
      "left-[20%] top-[26%] h-[38rem] w-[56rem] bg-emerald-300/18 dark:bg-emerald-300/12",
    animate: {
      x: ["0%", "5%", "-8%", "0%"],
      y: ["0%", "-9%", "4%", "0%"],
      rotate: [0, 6, -8, 0],
      scale: [1, 1.12, 1.02, 1],
    },
    duration: 28,
  },
  {
    className:
      "bottom-[-26%] right-[8%] h-[36rem] w-[54rem] bg-amber-300/14 dark:bg-amber-300/10",
    animate: {
      x: ["0%", "-6%", "7%", "0%"],
      y: ["0%", "5%", "-8%", "0%"],
      rotate: [0, 9, -5, 0],
      scale: [1, 1.05, 0.98, 1],
    },
    duration: 32,
  },
];

export const Background = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.58),transparent_58%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.08),transparent_58%)]" />
      <div className="absolute inset-0 opacity-80 blur-3xl">
        {auroraLayers.map((layer, index) => (
          <motion.div
            key={layer.className}
            className={`absolute rounded-full mix-blend-multiply dark:mix-blend-screen ${layer.className}`}
            animate={reduceMotion ? undefined : layer.animate}
            transition={{
              duration: layer.duration,
              ease: "easeInOut",
              repeat: Infinity,
              delay: index * 0.6,
            }}
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,transparent_58%,hsl(var(--background))_100%)]" />
      <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)] bg-[linear-gradient(115deg,transparent_15%,rgba(255,255,255,0.20)_36%,transparent_58%)] opacity-50 dark:opacity-20" />
    </div>
  );
};
