import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, useRef, useMemo, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import appCss from "../styles.css?url";
import { AuthProvider } from "@/components/AuthProvider";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Lost in space</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This planet isn't on the star chart. Return to the solar system.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    console.error("[CosmosX] Root error boundary caught:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Signal lost
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. Refresh to re-establish contact.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

/* ─── 3D LOGO & STARFIELD COMPONENT ─── */
function Logo3D({ scale = 1.0 }: { scale?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.45;
      groupRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.3) * 0.2;
    }
  });

  const chainLinks = 14;
  const radius = 2.0;

  return (
    <group ref={groupRef} scale={[scale, scale, scale]}>
      {/* Central Planet Sphere */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[1.2, 64, 64]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.15}
          metalness={0.8}
        />
      </mesh>

      {/* Orbit Chain Ring */}
      <group rotation={[Math.PI / 6, 0, 0]}>
        {Array.from({ length: chainLinks }).map((_, i) => {
          const angle = (i / chainLinks) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          const rotY = -angle;
          const rotX = Math.PI / 2;
          const rotZ = i % 2 === 0 ? 0 : Math.PI / 2;

          return (
            <mesh key={i} position={[x, 0, z]} rotation={[rotX, rotY, rotZ]}>
              <torusGeometry args={[0.22, 0.05, 12, 24]} />
              <meshStandardMaterial
                color="#ffffff"
                roughness={0.15}
                metalness={0.85}
              />
            </mesh>
          );
        })}
      </group>

      {/* Crossed X Emblem */}
      <group position={[0.4, -0.4, 0.8]} rotation={[0, Math.PI / 4, 0]}>
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.22, 1.4, 0.08]} />
          <meshStandardMaterial
            color="#ffffff"
            roughness={0.15}
            metalness={0.8}
          />
        </mesh>
        <mesh position={[0, 0, 0]} rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[0.22, 1.4, 0.08]} />
          <meshStandardMaterial
            color="#ffffff"
            roughness={0.15}
            metalness={0.8}
          />
        </mesh>
      </group>
    </group>
  );
}

function Starfield3D() {
  const pointsRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.02;
    }
  });

  const starCount = 800;
  const positions = useMemo(() => {
    const pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const radius = 18 + Math.random() * 32;
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);
    }
    return pos;
  }, []);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.12}
        sizeAttenuation={true}
        transparent
        opacity={0.8}
      />
    </points>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CosmosX — Master Blockchain by Exploring the Solar System" },
      {
        name: "description",
        content:
          "CosmosX is an immersive interactive learning platform that teaches blockchain through cinematic 3D simulations of our solar system, before your first real Stellar transaction.",
      },
      { name: "author", content: "CosmosX" },
      { property: "og:title", content: "CosmosX — Master Blockchain by Exploring the Solar System" },
      {
        property: "og:description",
        content:
          "CosmosX is an immersive interactive learning platform that teaches blockchain through cinematic 3D simulations of our solar system, before your first real Stellar transaction.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "CosmosX — Master Blockchain by Exploring the Solar System" },
      { name: "twitter:description", content: "CosmosX is an immersive interactive learning platform that teaches blockchain through cinematic 3D simulations of our solar system, before your first real Stellar transaction." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/tZWBRbLgYFMTm2tctDyVxnV21l43/social-images/social-1783756701459-7f1c258e-4341-4c15-8093-3fb41d45c813.webp" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/tZWBRbLgYFMTm2tctDyVxnV21l43/social-images/social-1783756701459-7f1c258e-4341-4c15-8093-3fb41d45c813.webp" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/logo.jpg", type: "image/jpeg" },
      { rel: "apple-touch-icon", href: "/logo.jpg" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // Show the loading screen only ONCE per browser session, not on every SPA
  // navigation. We use sessionStorage so navigating between pages feels instant.
  const [isLoading, setIsLoading] = useState(() => {
    if (typeof window === "undefined") return false;
    return !window.sessionStorage.getItem("cosmosx-booted");
  });
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Accelerated loading: 0 → 100 in ~800ms (step +5 every 40ms)
  useEffect(() => {
    if (!isLoading) return;
    const interval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            window.sessionStorage.setItem("cosmosx-booted", "1");
            setIsLoading(false);
          }, 400);
          return 100;
        }
        return prev + 5;
      });
    }, 40);
    return () => clearInterval(interval);
  }, [isLoading]);

  // 1. Initial Space Loading Screen with 2D logo
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 bg-[#02040a] flex flex-col items-center justify-center select-none font-sans overflow-hidden">
        {/* Full screen realistic space canvas background */}
        <div className="absolute inset-0 z-0">
          <Canvas camera={{ position: [0, 0, 5] }}>
            <ambientLight intensity={0.25} />
            <Starfield3D />
          </Canvas>
        </div>

        {/* 2D Logo at the center */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center -mt-10">
          <motion.img
            src="/logo.jpg"
            alt="CosmosX logo"
            initial={{ opacity: 0, scale: 0.93 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="w-48 h-48 md:w-56 md:h-56 object-contain rounded-2xl shadow-[0_0_60px_rgba(255,255,255,0.06)] border border-white/5"
          />
        </div>

        {/* Loading HUD Overlay */}
        <div className="relative z-10 w-full max-w-xs space-y-4 text-center mt-auto pb-16">
          <div className="space-y-1">
            <h1 className="font-rushblade text-xl tracking-[0.2em] text-white">COSMOSX</h1>
            <p className="font-mono text-[8px] text-cyan-400 tracking-widest uppercase">Establishing Orbital Telemetry Link</p>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between font-mono text-[8px] text-slate-500">
              <span>INITIALIZING MODULES...</span>
              <span>{loadingProgress}%</span>
            </div>
            {/* Glowing Loading Bar */}
            <div className="h-1 bg-slate-950 rounded-full border border-white/5 overflow-hidden p-px">
              <div
                className="h-full rounded-full bg-linear-to-r from-cyan-400 via-blue-500 to-indigo-600 shadow-[0_0_12px_rgba(6,182,212,0.6)] transition-all duration-300"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Main app wrapped in AuthProvider
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    </QueryClientProvider>
  );
}

