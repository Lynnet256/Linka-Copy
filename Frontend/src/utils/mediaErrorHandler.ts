/**
 * Utility to handle media-related AbortError issues
 * Addresses "The play() request was interrupted by a call to pause()" errors
 */

export class MediaErrorHandler {
  private static speechQueue: SpeechSynthesisUtterance[] = [];
  private static isSpeaking = false;

  /**
   * Safely speak text using Speech Synthesis API
   * Handles AbortError by queuing requests
   */
  static speakText(text: string, options?: SpeechSynthesisUtterance): void {
    // Check if speech synthesis is supported
    if (!window.speechSynthesis) {
      console.warn('Speech synthesis not supported');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Copy options if provided
    if (options) {
      Object.assign(utterance, options);
    }

    // Set up error handling
    utterance.onerror = (event) => {
      console.warn('Speech synthesis error:', event.error);
      this.isSpeaking = false;
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.processSpeechQueue();
    };

    // Queue the utterance
    this.speechQueue.push(utterance);
    this.processSpeechQueue();
  }

  /**
   * Process the speech synthesis queue
   */
  private static processSpeechQueue(): void {
    if (this.isSpeaking || this.speechQueue.length === 0) {
      return;
    }

    const utterance = this.speechQueue.shift();
    if (!utterance) return;

    try {
      this.isSpeaking = true;
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.warn('Speech synthesis error:', error);
      this.isSpeaking = false;
      // Try next utterance
      setTimeout(() => this.processSpeechQueue(), 100);
    }
  }

  /**
   * Cancel all speech synthesis
   */
  static cancelSpeech(): void {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      this.speechQueue = [];
      this.isSpeaking = false;
    }
  }

  /**
   * Safely play audio with AbortError handling
   */
  static safePlay(audioElement: HTMLAudioElement): Promise<void> {
    return new Promise((resolve, reject) => {
      const playPromise = audioElement.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => resolve())
          .catch((error) => {
            // Handle AbortError specifically
            if (error.name === 'AbortError') {
              console.warn('Audio play() was interrupted by pause()');
              resolve(); // Don't reject for AbortError
            } else {
              reject(error);
            }
          });
      }
    });
  }

  /**
   * Create a safe audio element
   */
  static createSafeAudio(src?: string): HTMLAudioElement {
    const audio = new Audio(src);

    // Handle pause/play conflicts
    audio.addEventListener('play', () => {
      // Ensure we don't have conflicting play requests
      setTimeout(() => {
        if (audio.paused) {
          console.warn('Audio element was paused during play - resuming');
          audio.play().catch(() => {
            // Silent fail for AbortError
          });
        }
      }, 10);
    });

    // Handle the specific AbortError
    audio.addEventListener('error', (event) => {
      const error = event.target as HTMLAudioElement;
      console.warn('Audio error:', error.error);
    });

    return audio;
  }

  /**
   * Handle browser notifications that might cause audio conflicts
   */
  static async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Browser does not support notifications');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.warn('Notification permission error:', error);
      return false;
    }
  }

  /**
   * Show notification without audio conflicts
   */
  static showNotification(title: string, options?: NotificationOptions): void {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }

    try {
      const notification = new Notification(title, {
        ...options,
        silent: true, // Prevent audio conflicts
      });

      // Auto-close after 5 seconds
      setTimeout(() => notification.close(), 5000);
    } catch (error) {
      console.warn('Notification error:', error);
    }
  }
}

/**
 * Hook for React components to handle media errors
 */
export const useMediaErrorHandling = () => {
  const handleSpeech = (text: string, options?: SpeechSynthesisUtterance) => {
    MediaErrorHandler.speakText(text, options);
  };

  const cancelSpeech = () => {
    MediaErrorHandler.cancelSpeech();
  };

  const safePlay = (audio: HTMLAudioElement) => {
    return MediaErrorHandler.safePlay(audio);
  };

  const showSafeNotification = (title: string, options?: NotificationOptions) => {
    MediaErrorHandler.showNotification(title, options);
  };

  return {
    handleSpeech,
    cancelSpeech,
    safePlay,
    showSafeNotification,
    requestNotificationPermission: MediaErrorHandler.requestNotificationPermission,
  };
};

export default MediaErrorHandler;