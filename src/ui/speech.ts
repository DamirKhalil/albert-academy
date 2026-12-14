const LANG: Record<string, string> = {
  ru: "ru-RU",
  es: "es-ES",
  ca: "ca-ES",
  en: "en-US",
};

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, lang: "ru" | "es" | "ca" | "en" = "ru"): boolean {
  if (!canSpeak() || !text.trim()) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LANG[lang];
  utterance.rate = lang === "ru" ? 0.94 : 0.9;
  const voices = synth.getVoices();
  const voice = voices.find((item) => item.lang.toLowerCase().startsWith(lang));
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
  return true;
}

export function stopSpeak(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}
