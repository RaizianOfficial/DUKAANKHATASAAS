/**
 * DukaanKhata Voice Service
 * Wraps browser Web Speech API for natural Indian Hindi (hi-IN) voice feedback
 */
export class VoiceService {
  private static isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  /**
   * Speak a phrase using Indian Hindi voice where supported
   */
  public static speak(text: string, enabled: boolean = true): void {
    if (!this.isSupported() || !enabled || !text) return;

    try {
      const synth = window.speechSynthesis;
      // Abort any ongoing speech to prevent overlapping queues
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'hi-IN';
      utterance.rate = 0.95; // Steady, clear shopkeeper pace
      utterance.pitch = 1.0;

      // Detect any native Hindi voice installed on client device
      const voices = synth.getVoices();
      const hindiVoice = voices.find(
        (v) =>
          v.lang.toLowerCase().includes('hi-in') ||
          v.lang.toLowerCase().includes('hi') ||
          v.name.toLowerCase().includes('hindi')
      );
      if (hindiVoice) {
        utterance.voice = hindiVoice;
      }

      synth.speak(utterance);
    } catch (err) {
      console.warn('[VoiceService] Speech synthesis failed silently:', err);
    }
  }

  /**
   * Cancel any pending speech
   */
  public static cancel(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}
