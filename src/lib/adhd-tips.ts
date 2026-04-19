export type TipCategory = "focus" | "energy" | "overwhelm" | "starting" | "time" | "rest";

export interface ADHDTip {
  id: string;
  content: string;
  category: TipCategory;
  emoji: string;
}

export const ADHD_TIPS: ADHDTip[] = [
  // Focus / Fokus
  { id: "f1", category: "focus", emoji: "🎯", content: "Zasada 2 minut: Jeśli zadanie zajmuje <2 minut — zrób je TERAZ." },
  { id: "f2", category: "focus", emoji: "🍅", content: "Pomodoro + 5 min przerwy. Nie przedłużaj przerwy — ADHD uwielbia 'jeszcze chwilkę'." },
  { id: "f3", category: "focus", emoji: "🎧", content: "Brown noise lub binaural beats. Czasem cisza jest zbyt głośna dla ADHD." },
  { id: "f4", category: "focus", emoji: "📵", content: "Telefon w inny pokój lub tryb Samolot. Out of sight = out of mind." },
  { id: "f5", category: "focus", emoji: "📝", content: "Brain dump — wyrzuć wszystkie myśli na papier, potem wróć do zadania." },
  { id: "f6", category: "focus", emoji: "🎮", content: "Body doubling: włącz sesję z Body Doubling w Questly lub usiądź do pracy gdzie ktoś inny też pracuje." },
  
  // Starting / Rozpoczynanie
  { id: "s1", category: "starting", emoji: "🏃", content: "Zacznij brzydko. Nie czekaj na idealne warunki — zacznij byle jak." },
  { id: "s2", category: "starting", emoji: "🔪", content: "Zadanie brzydkie? Podziel na 3 minikroki. Najmniejszy pierwszy." },
  { id: "s3", category: "starting", emoji: "⏱️", content: "Odwrotny timer: 'Pracuję tylko 5 minut'. ADHD często 'wciąga się' po starcie." },
  { id: "s4", category: "starting", emoji: "🚪", content: "Rytuał startowy: ta sama muzyka, to samo miejsce, ten sam napój = sygnał dla mózgu." },
  
  // Overwhelm / Przytłoczenie
  { id: "o1", category: "overwhelm", emoji: "🧊", content: "Zamrożenie: gdy wszystko naraz, użyj Streak Freeze. Przetrwaj dzień." },
  { id: "o2", category: "overwhelm", emoji: "🚨", content: "Tryb Kryzysowy: jedno zadanie, 30 minut. Reszta świata nie istnieje." },
  { id: "o3", category: "overwhelm", emoji: "🗑️", content: "Daj sobie prawo do 'gównianego' wyniku. Lepsze zrobione niż idealne." },
  { id: "o4", category: "overwhelm", emoji: "💨", content: "Box breathing: 4s wdech, 4s trzymaj, 4s wydech, 4s pauza." },
  { id: "o5", category: "overwhelm", emoji: "🎯", content: "Pytanie magiczne: 'Co JEDNO mogę zrobić, żeby poczuć się lepiej?'" },
  
  // Energy / Energia
  { id: "e1", category: "energy", emoji: "⚡", content: "Wysoka energia = zrób trudne zadanie. Niska energia = rutyna/email." },
  { id: "e2", category: "energy", emoji: "🍫", content: "ADHD brain = glukoza + dopamina. Woda + przekąska przed trudnym zadaniem." },
  { id: "e3", category: "energy", emoji: "🚶", content: "Ruch = focus. 5-min spacer przed ważnym zadaniem." },
  { id: "e4", category: "energy", emoji: "☀️", content: "Światło dzienne w ciągu 1h od przebudzenia. Reguluje kortyzol i sen." },
  { id: "e5", category: "energy", emoji: "💤", content: "Hyperfocus nie zwalnia z spania. ADHD potrzebuje WIĘCEJ snu niż neurotypical." },
  
  // Time / Czas
  { id: "t1", category: "time", emoji: "🕐", content: "Time blindness: ustaw widoczny timer. 'Niewidzialny' czas nie istnieje dla ADHD." },
  { id: "t2", category: "time", emoji: "⏰", content: "Alarmy, nie przypomnienia. Przypomnienia = można odklikać. Alarm = trzeba odpowiedzieć." },
  { id: "t3", category: "time", emoji: "🎁", content: "'Jeśli-To' planowanie: 'Jeśli skończę raport, to pogram 30 min'." },
  { id: "t4", category: "time", emoji: "🛑", content: "Dopamine chase: gdy 'muszę sprawdzić tylko jedno' — to ADHD. Użyj Streak Freeze i wróć." },
  { id: "t5", category: "time", emoji: "📊", content: "Review tygodnia: co działało? Kiedy miałeś fokus? Szukaj patternów, nie win." },
  
  // Rest / Odpoczynek
  { id: "r1", category: "rest", emoji: "🛌", content: "Odpoczynek to nie lenistwo. ADHD mózg przepala energię 2x szybciej." },
  { id: "r2", category: "rest", emoji: "🎨", content: "Creative rest: rysowanie, muzyka, lego — aktywny wypoczynek > scrollowanie." },
  { id: "r3", category: "rest", emoji: "🌳", content: "Nature bath: 20 minut na zewnątrz, bez telefonu. Reset dla przytłoczonego mózgu." },
  { id: "r4", category: "rest", emoji: "🧘", content: "Nie medytuj dłużej niż 5 min. ADHD mózg nienawidzi nudy." },
];

export function getTipForToday(): ADHDTip {
  const today = new Date().toDateString();
  const saved = typeof window !== "undefined" ? localStorage.getItem("adhd-tip-date") : null;
  const savedId = typeof window !== "undefined" ? localStorage.getItem("adhd-tip-id") : null;
  
  // Return same tip if already shown today
  if (saved === today && savedId) {
    const tip = ADHD_TIPS.find((t) => t.id === savedId);
    if (tip) return tip;
  }
  
  // Get random new tip (weighted by category to ensure variety)
  const categories: TipCategory[] = ["focus", "starting", "overwhelm", "energy", "time", "rest"];
  const randomCategory = categories[Math.floor(Math.random() * categories.length)];
  const tipsInCategory = ADHD_TIPS.filter((t) => t.category === randomCategory);
  const tip = tipsInCategory[Math.floor(Math.random() * tipsInCategory.length)];
  
  // Save to localStorage
  if (typeof window !== "undefined") {
    localStorage.setItem("adhd-tip-date", today);
    localStorage.setItem("adhd-tip-id", tip.id);
  }
  
  return tip;
}

export function getRandomTip(): ADHDTip {
  return ADHD_TIPS[Math.floor(Math.random() * ADHD_TIPS.length)];
}
