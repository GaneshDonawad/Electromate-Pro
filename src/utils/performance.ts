// ============================================
// ELECTROMATE AI — Performance Utilities
// ============================================

export const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export const useReducedAnimations = prefersReducedMotion();

export const optimizedTransition = {
  duration: useReducedAnimations ? 0.1 : 0.3,
  ease: 'easeOut',
};

export const debounce = <T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export const throttle = <T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// Reduce animation complexity based on device performance
export const getAnimationIntensity = (): 'low' | 'medium' | 'high' => {
  // Check for low-end devices
  const cores = navigator.hardwareConcurrency || 1;
  const ram = (navigator as { deviceMemory?: number }).deviceMemory || 4;
  
  if (cores <= 2 || ram <= 2) return 'low';
  if (cores <= 4 || ram <= 4) return 'medium';
  return 'high';
};
