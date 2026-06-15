import { useState, useEffect, useCallback } from "react";

// ── CONSTANTS ─────────────────────────────────────────────────────────────────
const TABS = ["Overview", "Meal Plan", "Exercise", "Tips", "Calendar", "Sleep", "Journal"];

const INJURY_DATE  = new Date(2025, 4, 2);   // May 2 2025
const SURGEON_DATE = new Date(2025, 6, 3);   // Jul 3 2025

const MEAL_NAMES = ["Breakfast", "Lunch", "Snack", "Dinner"];
const MOODS = ["😞","😕","😐","🙂","😄"];
const MOOD_LABELS = ["Rough","Tough","Okay","Good","Great"];

// ── STATIC DATA ───────────────────────────────────────────────────────────────
const OVERVIEW = {
  injury: [
    { label: "Impaction fracture", detail: "Medial head of the talus — marked bone marrow oedema" },
    { label: "Osteochondral fracture", detail: "Lateral talar dome — loose bone fragment + marrow oedema" },
    { label: "Joint effusion", detail: "Moderate ankle joint recess swelling with synovitis" },
    { label: "ATFL tear (high-grade)", detail: "Full-thickness tear of the anterior talofibular ligament" },
    { label: "Deltoid ligament (high-grade partial)", detail: "Deep tibiotalar component affected" },
    { label: "Calcaneofibular ligament", detail: "High-grade partial tear confirmed" },
  ],
  phases: [
    { phase: "Phase 1", dates: "Now → Jul 3",  label: "Pre-surgery prep",          color: "#e74c3c" },
    { phase: "Phase 2", dates: "Jul 3 → ~Aug", label: "Post-surgery acute",         color: "#e67e22" },
    { phase: "Phase 3", dates: "Aug → Oct",    label: "Rehab & mobility",           color: "#d4ac0d" },
    { phase: "Phase 4", dates: "Oct+",         label: "Strength & return to life",  color: "#2ecc71" },
  ],
};

const MEAL_PLAN = {
  principles: [
    "High protein (≥160g/day) to preserve muscle while losing fat",
    "Anti-inflammatory foods: oily fish, berries, leafy greens, turmeric",
    "Collagen-supporting nutrients: Vitamin C, zinc, glycine (bone broth)",
    "Low processed sugar and alcohol — both impair healing significantly",
    "Roughly 2,000–2,200 kcal/day for ~0.5–1kg loss per week",
  ],
  days: [
    { day:"Monday", meals:[
      { name:"🍳 Breakfast — Protein scrambled eggs", kcal:420, protein:42,
        ingredients:["3 large eggs","100g smoked salmon","1 cup baby spinach","1 tbsp olive oil","Salt, pepper, chilli flakes"],
        instructions:"Heat olive oil medium. Wilt spinach 1 min. Whisk eggs, pour in, scramble gently. Top with smoked salmon off heat. Season." },
      { name:"🥗 Lunch — Chicken & quinoa bowl", kcal:520, protein:48,
        ingredients:["150g grilled chicken breast","80g dry quinoa","1 cup cherry tomatoes","1 cup cucumber diced","Handful baby spinach","Juice of 1 lemon","1 tbsp olive oil","Salt & pepper"],
        instructions:"Cook quinoa (15 min, 2:1 water). Grill chicken 6 min each side. Slice. Combine all, dress with lemon + olive oil." },
      { name:"🍵 Snack — Greek yoghurt parfait", kcal:280, protein:18,
        ingredients:["200g plain Greek yoghurt","1 cup frozen berries thawed","1 tbsp chia seeds","Small drizzle honey"],
        instructions:"Layer yoghurt, berries, chia seeds. Drizzle honey." },
      { name:"🍲 Dinner — Salmon + roasted veg", kcal:540, protein:44,
        ingredients:["180g salmon fillet","1 medium sweet potato cubed","1 cup broccoli","1 zucchini sliced","2 cloves garlic","1 tbsp olive oil","Lemon, paprika, salt, pepper"],
        instructions:"Oven 200°C. Toss veg in olive oil, garlic, paprika. Roast 25 min. Pan-fry salmon skin-down 4 min, flip 3 min. Squeeze lemon." },
    ]},
    { day:"Tuesday", meals:[
      { name:"🥣 Breakfast — Overnight oats", kcal:520, protein:38,
        ingredients:["80g rolled oats","250ml milk","1 scoop vanilla protein powder","1 banana sliced","1 tbsp peanut butter","Pinch cinnamon"],
        instructions:"Night before: combine oats, milk, protein, cinnamon in jar. Refrigerate. Morning: top with banana and peanut butter." },
      { name:"🌯 Lunch — Beef & veggie wrap", kcal:580, protein:44,
        ingredients:["150g lean beef mince","2 large wholegrain wraps","1 cup mixed lettuce","1 tomato sliced","½ avocado","2 tbsp salsa","½ tsp cumin, ½ tsp paprika"],
        instructions:"Cook mince with spices until browned. Warm wraps. Load with mince, lettuce, tomato, avocado, salsa." },
      { name:"🍎 Snack — Apple + cottage cheese", kcal:220, protein:16,
        ingredients:["1 large apple","150g low-fat cottage cheese","Pinch cinnamon"],
        instructions:"Slice apple. Serve alongside cottage cheese dusted with cinnamon." },
      { name:"🍗 Dinner — Chicken stir fry", kcal:510, protein:42,
        ingredients:["180g chicken thigh sliced","2 cups stir fry veg","2 tbsp low-sodium soy sauce","1 tbsp oyster sauce","1 tsp sesame oil","1 tsp ginger","1 clove garlic","150g brown rice"],
        instructions:"Wok on high. Cook chicken golden. Add garlic and ginger 30 sec. Add veg, toss 3 min. Add sauces. Serve on rice." },
    ]},
    { day:"Wednesday", meals:[
      { name:"🥚 Breakfast — Veggie omelette", kcal:430, protein:36,
        ingredients:["4 eggs","½ cup diced capsicum","½ cup mushrooms sliced","½ cup spinach","30g feta cheese","1 tbsp olive oil"],
        instructions:"Sauté veg 3 min. Whisk eggs, pour over. Cook medium-low, lift edges. Fold, top with feta." },
      { name:"🥫 Lunch — Tuna & chickpea salad", kcal:480, protein:46,
        ingredients:["185g can tuna drained","400g can chickpeas rinsed","1 cup cherry tomatoes","1 cucumber diced","Red onion sliced","Lemon","1 tbsp olive oil","Parsley"],
        instructions:"Combine all. Dress with lemon and olive oil. Season." },
      { name:"🧀 Snack — Rice cakes + hummus", kcal:200, protein:8,
        ingredients:["4 plain rice cakes","4 tbsp hummus","Sliced cucumber"],
        instructions:"Spread hummus on rice cakes. Top with cucumber." },
      { name:"🥩 Dinner — Beef steak + mash + greens", kcal:560, protein:48,
        ingredients:["150g lean rump steak","2 medium potatoes","1 tbsp butter","Splash milk","1 cup broccolini","Salt, pepper, garlic powder"],
        instructions:"Boil potatoes 15 min, mash with butter and milk. Pan-fry steak 3 min each side. Steam greens 3 min." },
    ]},
    { day:"Thursday", meals:[
      { name:"🍳 Breakfast — Bone broth egg drop soup", kcal:220, protein:22,
        ingredients:["500ml bone broth","2 eggs whisked","1 cup baby spinach","1 spring onion sliced","Pinch turmeric","Salt & pepper"],
        instructions:"Heat broth to simmer. Add turmeric. Slowly drizzle whisked eggs while stirring. Add spinach 1 min. Top with spring onion." },
      { name:"🍱 Lunch — Turkey & sweet potato bowl", kcal:510, protein:44,
        ingredients:["150g ground turkey","1 medium sweet potato roasted","1 cup kale","1 tbsp tahini","Juice ½ lemon","1 clove garlic","½ tsp cumin"],
        instructions:"Roast sweet potato 200°C 20 min. Cook turkey with garlic and cumin. Mix tahini + lemon. Bowl up with kale." },
      { name:"🍌 Snack — Banana protein smoothie", kcal:380, protein:32,
        ingredients:["1 banana","1 scoop chocolate protein powder","200ml milk","1 tbsp almond butter","4 ice cubes"],
        instructions:"Blend all until smooth. Drink immediately." },
      { name:"🐟 Dinner — Baked cod with lentils", kcal:490, protein:48,
        ingredients:["200g cod fillet","400g can brown lentils","1 can diced tomatoes","1 onion diced","2 cloves garlic","1 tsp smoked paprika","1 tsp cumin","1 tbsp olive oil"],
        instructions:"Sauté onion and garlic. Add spices, lentils, tomatoes. Simmer 10 min. Lay fish on top, cover, cook 10 min." },
    ]},
    { day:"Friday", meals:[
      { name:"🧇 Breakfast — Protein pancakes", kcal:440, protein:36,
        ingredients:["2 bananas mashed","2 eggs","1 scoop protein powder","½ tsp baking powder","Splash milk","Berries to serve"],
        instructions:"Mix into batter. Cook small pancakes medium heat 2 min each side. Serve with berries." },
      { name:"🥙 Lunch — Chicken caesar wrap", kcal:500, protein:46,
        ingredients:["150g cooked chicken breast sliced","2 wholegrain wraps","2 cups cos lettuce","30g parmesan shaved","2 tbsp light caesar dressing","Cracked pepper"],
        instructions:"Toss lettuce with dressing. Fill wraps with chicken, lettuce, parmesan. Wrap and eat." },
      { name:"🥜 Snack — Mixed nuts + boiled egg", kcal:300, protein:18,
        ingredients:["30g mixed unsalted nuts","2 hard boiled eggs"],
        instructions:"Boil eggs 8 min, peel. Serve with nuts." },
      { name:"🍛 Dinner — Chicken tikka with rice", kcal:580, protein:46,
        ingredients:["200g chicken thigh cubed","3 tbsp tikka masala paste","150ml coconut cream","1 can diced tomatoes","150g basmati rice","Fresh coriander"],
        instructions:"Marinate chicken in tikka paste 30 min. Seal in pan. Add tomatoes and coconut cream. Simmer 15 min. Serve on rice." },
    ]},
    { day:"Saturday", meals:[
      { name:"🍳 Breakfast — Healthy fry up", kcal:480, protein:40,
        ingredients:["2 eggs poached","2 turkey bacon rashers","1 grilled tomato","½ cup mushrooms grilled","1 slice wholegrain toast","Spinach wilted"],
        instructions:"Cook everything in a pan or under grill. Poach eggs 3-4 min. Plate it up." },
      { name:"🥗 Lunch — Roast veg & halloumi salad", kcal:480, protein:28,
        ingredients:["100g halloumi sliced","1 cup roasted capsicum, zucchini, red onion","Large handful rocket","Cherry tomatoes","2 tbsp balsamic glaze","1 tbsp olive oil"],
        instructions:"Roast veg 200°C 20 min. Pan-fry halloumi golden both sides. Toss rocket + tomatoes. Top with veg, halloumi, drizzle dressing." },
      { name:"🍊 Snack — Fruit + yoghurt", kcal:200, protein:14,
        ingredients:["150g Greek yoghurt","1 orange segmented","1 tbsp flaxseeds"],
        instructions:"Mix and eat." },
      { name:"🍣 Dinner — Teriyaki salmon bowl", kcal:580, protein:46,
        ingredients:["180g salmon","3 tbsp low-sugar teriyaki sauce","150g brown rice cooked","½ cup edamame","½ avocado sliced","Sesame seeds","Sliced cucumber"],
        instructions:"Marinate salmon 15 min. Pan-fry skin-down 4 min, flip 3 min. Bowl with rice, edamame, avocado, cucumber. Top with salmon and sesame seeds." },
    ]},
    { day:"Sunday", meals:[
      { name:"🥣 Breakfast — Smoothie bowl", kcal:420, protein:30,
        ingredients:["1 frozen banana","1 cup frozen mixed berries","1 scoop protein powder","Splash milk","Toppings: granola, banana, chia seeds"],
        instructions:"Blend frozen fruit + protein + milk until thick. Pour in bowl. Add toppings." },
      { name:"🍲 Lunch — Big batch chicken soup", kcal:420, protein:40,
        ingredients:["2 chicken breasts","2 carrots diced","3 celery stalks","1 onion","3 cloves garlic","1.5L chicken stock","1 cup pasta or rice","Parsley, salt, pepper"],
        instructions:"Simmer chicken in stock with veg 25 min. Shred chicken, return to pot. Add pasta/rice, cook 10 min. Season. Makes 3-4 servings." },
      { name:"🍫 Snack — Dark chocolate + almonds", kcal:200, protein:5,
        ingredients:["20g 70%+ dark chocolate","20g almonds"],
        instructions:"Eat together. Enjoy Sunday." },
      { name:"🥩 Dinner — Slow cooked beef + veg", kcal:520, protein:44,
        ingredients:["200g lean beef chuck cubed","2 potatoes cubed","2 carrots","1 onion","400ml beef stock","1 tbsp Worcestershire sauce","Thyme, rosemary"],
        instructions:"Slow cooker: add all, cook 6-8hrs low. Or oven at 160°C covered for 2.5hrs. Serve in a bowl." },
    ]},
  ],
};

const EXERCISES = [
  {
    category:"🏊 Pool — Zero Impact Cardio", color:"#1a6fa8", bg:"#e8f4fd",
    note:"Pool is your greatest asset. Water removes ~80% of bodyweight so you can do real cardio safely.",
    items:[
      { name:"Deep Water Running", sets:"3 × 10 min", intensity:"Moderate",
        howto:"Use a pool flotation belt or hold the lane rope. Jog in place in deep end. Upright posture, pump arms like running.",
        caution:"Boot off in pool only with surgeon/physio approval.", benefit:"Full cardio burn, zero ankle load. Burns ~400–600 cal/hr equivalent." },
      { name:"Upper Body Lap Swimming", sets:"4 × 4 laps, rest 60 sec", intensity:"Moderate–High",
        howto:"Use a pull buoy between your thighs. Focus on freestyle or backstroke arms only. Keep legs still.",
        caution:"Pull buoy keeps legs elevated — no ankle movement needed.", benefit:"Major calorie burn, builds shoulder, back and arm strength." },
      { name:"Seated Flutter Kicks", sets:"3 × 2 min", intensity:"Low",
        howto:"Sit on pool steps. Extend legs forward, gently flutter kick below surface. Keep movement small.",
        caution:"Only once you have pain-free ankle range of motion.", benefit:"Gentle ankle mobility, quad activation." },
    ]
  },
  {
    category:"💪 Gym — Upper Body & Core", color:"#7d3cae", bg:"#f5eef8",
    note:"Everything seated or lying down. You can build serious strength right now.",
    items:[
      { name:"Seated Dumbbell Press", sets:"4 × 10–12 reps", intensity:"Moderate",
        howto:"Sit with back supported. Dumbbells at shoulder height, palms forward. Press overhead. Lower slowly.",
        caution:"Sit close to a wall or use a bench with back support.", benefit:"Shoulders, triceps, upper chest." },
      { name:"Seated Cable Rows", sets:"4 × 12 reps", intensity:"Moderate",
        howto:"Sit at cable machine. Grip handle, chest tall. Pull to belly button, squeeze shoulder blades. Slowly extend back.",
        caution:"Keep feet flat on footplates. No standing.", benefit:"Back width and thickness." },
      { name:"Lat Pulldowns", sets:"4 × 10 reps", intensity:"Moderate",
        howto:"Sit at lat pulldown. Grip wider than shoulders. Pull bar to upper chest, lean back slightly, squeeze lats. Control the return.",
        caution:"Pad rests on thighs to keep you stable.", benefit:"Builds the V-shape back, great for posture." },
      { name:"Seated Bicep Curls", sets:"3 × 12–15 reps", intensity:"Low–Moderate",
        howto:"Sit on bench. Dumbbells at sides. Curl to shoulders, elbows pinned. Lower slowly over 3 counts.",
        caution:"Keep seated throughout.", benefit:"Arm size and strength." },
      { name:"Tricep Rope Pushdowns", sets:"3 × 15 reps", intensity:"Low",
        howto:"Near cable machine, seated or standing with crutch. Grip rope at chest. Push down until arms fully extend. Control back up.",
        caution:"If standing, have crutch support.", benefit:"Triceps = 2/3 of arm size." },
      { name:"Lying Chest Press", sets:"4 × 10 reps", intensity:"Moderate",
        howto:"Lie on flat bench. Feet on bench or raised. Dumbbells at chest. Press up, squeeze chest. Lower slowly.",
        caution:"Use a spotter if going heavy.", benefit:"Chest and overall pushing strength." },
      { name:"Seated Core Twist", sets:"3 × 20 twists", intensity:"Low–Moderate",
        howto:"Sit on bench or mat. Hold medicine ball at chest. Lean back slightly. Rotate left and right touching ball to bench each side.",
        caution:"Slow and controlled — no momentum.", benefit:"Obliques, deep core, helps posture on crutches." },
      { name:"Lying Leg Raises", sets:"3 × 10–12 reps", intensity:"Moderate",
        howto:"Lie flat on mat. Hands under lower back. Legs straight, raise until vertical, lower slowly. If boot is heavy — uninjured leg only.",
        caution:"Keep lower back pressed to floor.", benefit:"Lower abs and hip flexors." },
    ]
  },
  {
    category:"🏠 Home — Daily Mobility", color:"#1e8449", bg:"#e9f7ef",
    note:"Do these every single day. Free and make a massive difference.",
    items:[
      { name:"Ankle Alphabet", sets:"Twice daily", intensity:"Very Low",
        howto:"Sit in chair, foot elevated. Using toes/foot, trace A–Z in the air. Slow, feel the full range.",
        caution:"Stop if sharp pain — dull stiffness is okay.", benefit:"Maintains joint mobility, reduces stiffness, promotes circulation." },
      { name:"Seated Calf Raises (Good leg)", sets:"3 × 20 reps", intensity:"Low",
        howto:"Sit in chair. Both feet flat on floor. Raise ONLY the uninjured heel as high as possible, hold 2 sec, lower.",
        caution:"Injured foot stays flat and relaxed.", benefit:"Maintains muscle on good leg, pumps blood to reduce swelling." },
      { name:"Doorway Chest Stretch", sets:"Hold 30 sec × 3", intensity:"Stretch",
        howto:"Stand in doorway on crutches. Forearms on door frame at shoulder height. Lean gently forward until you feel a chest stretch.",
        caution:"Weight on crutches — not through injured ankle.", benefit:"Critical for posture — crutches cause major tightness here." },
      { name:"Foot Elevation", sets:"As much as possible", intensity:"None",
        howto:"Whenever sitting — rest booted foot on a pillow or stool at or above heart level.",
        caution:"N/A", benefit:"Dramatically reduces swelling. One of the most important things you can do." },
    ]
  },
];

const TIPS = [
  { icon:"🧊", title:"Ice + Elevation Protocol", detail:"20 min ice, 10 min off, while elevated. Do this 3–4x daily especially in first weeks." },
  { icon:"💊", title:"Anti-inflammatory nutrition", detail:"Turmeric (with black pepper), omega-3s from salmon/sardines, and berries reduce systemic inflammation — eat them every day." },
  { icon:"🦴", title:"Bone healing nutrients", detail:"Prioritise calcium (dairy, leafy greens), Vitamin D (sunlight or supplement), and Vitamin C (citrus, capsicum). Consider collagen peptide powder in your morning drink." },
  { icon:"😴", title:"Sleep is the real recovery", detail:"Growth hormone that heals bone and soft tissue is released during deep sleep. Aim for 8–9 hours. Elevate foot on pillow while sleeping." },
  { icon:"🚭", title:"No smoking, minimal alcohol", detail:"Smoking severely impairs bone and ligament healing. Alcohol disrupts sleep quality and increases inflammation." },
  { icon:"📋", title:"Questions for July 3rd surgeon", detail:"Will I need surgery? Expected weight-bearing timeline? Physio referral? Foods/supplements to avoid or take?" },
  { icon:"⚖️", title:"Weight loss while healing", detail:"Every kg lost takes ~4kg off your joints when walking. Your 2,000 kcal plan targets ~0.5–1kg/week safely." },
  { icon:"🧠", title:"Mental health matters", detail:"Injury at 20 is tough. It's normal to feel frustrated or down. Pool sessions are genuine mood-lifters — use them." },
];

// ── HELPERS ───────────────────────────────────────────────────────────────────
const dateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate()+n); return r; };

const isSame = (a, b) =>
  a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();

const daysBetween = (a, b) => Math.floor((b - a) / 86400000);

const TODAY = new Date();

const shortDate = (d) => d.toLocaleDateString("en-NZ",{day:"numeric",month:"short"});
const longDate  = (d) => d.toLocaleDateString("en-NZ",{weekday:"long",day:"numeric",month:"long",year:"numeric"});

// ── localStorage helpers ──────────────────────────────────────────────────────
const LS = {
  get: (key) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
};

// ── SMALL UI COMPONENTS ───────────────────────────────────────────────────────
const Card = ({ children, style }) => (
  <div style={{ background:"white", borderRadius:12, padding:"14px 16px",
    boxShadow:"0 1px 4px rgba(0,0,0,0.08)", marginBottom:10, ...style }}>{children}</div>
);

const Tag = ({ children, color, filled, onClick }) => (
  <button onClick={onClick} style={{
    padding:"7px 13px", borderRadius:20, border:`2px solid ${color}`,
    background: filled ? color : "white", color: filled ? "white" : color,
    fontWeight:700, fontSize:13, cursor:"pointer", display:"flex", alignItems:"center", gap:5
  }}>{children}</button>
);

const Accordion = ({ title, sub, color, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background:"white", borderRadius:12, marginBottom:8, overflow:"hidden", boxShadow:"0 1px 4px rgba(0,0,0,0.07)" }}>
      <button onClick={() => setOpen(!open)} style={{
        width:"100%", padding:"13px 14px", background:"none", border:"none", cursor:"pointer",
        textAlign:"left", display:"flex", justifyContent:"space-between", alignItems:"center"
      }}>
        <div>
          <div style={{ fontWeight:700, fontSize:14 }}>{title}</div>
          {sub && <div style={{ fontSize:11, color:"#718096", marginTop:2 }}>{sub}</div>}
        </div>
        <span style={{ fontSize:20, color: color||"#2d6a9f", fontWeight:300 }}>{open?"−":"+"}</span>
      </button>
      {open && <div style={{ padding:"0 14px 14px", borderTop:"1px solid #f0f4f8" }}>{children}</div>}
    </div>
  );
};

const ProgressBar = ({ pct, color }) => (
  <div style={{ height:8, background:"#e2e8f0", borderRadius:4, overflow:"hidden" }}>
    <div style={{ height:"100%", width:`${pct}%`, background: color||"#2d6a9f", borderRadius:4, transition:"width 0.3s" }} />
  </div>
);

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("Overview");

  // Persisted state
  const [dayData,  setDayData]  = useState(() => LS.get("finn-daydata")  || {});
  const [journal,  setJournal]  = useState(() => LS.get("finn-journal")  || {});
  const [sleep,    setSleep]    = useState(() => LS.get("finn-sleep")    || {});

  // UI state
  const [mealDay,       setMealDay]       = useState(0);
  const [calMonth,      setCalMonth]      = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
  const [calSelected,   setCalSelected]   = useState(TODAY);
  const [journalDay,    setJournalDay]    = useState(TODAY);
  const [journalText,   setJournalText]   = useState("");
  const [journalMood,   setJournalMood]   = useState(3);
  const [sleepDay,      setSleepDay]      = useState(TODAY);
  const [sleepBed,      setSleepBed]      = useState("22:30");
  const [sleepWake,     setSleepWake]     = useState("07:00");
  const [sleepQuality,  setSleepQuality]  = useState(3);
  const [sleepNotes,    setSleepNotes]    = useState("");
  const [savedMsg,      setSavedMsg]      = useState("");

  // Persist helpers
  const saveDayData = useCallback((next) => { setDayData(next); LS.set("finn-daydata", next); }, []);
  const saveJournal = useCallback((next) => { setJournal(next); LS.set("finn-journal", next); }, []);
  const saveSleep   = useCallback((next) => { setSleep(next);   LS.set("finn-sleep",   next); }, []);

  // Load journal entry when day changes
  useEffect(() => {
    const k = dateKey(journalDay);
    const e = journal[k] || {};
    setJournalText(e.text || "");
    setJournalMood(e.mood || 3);
  }, [journalDay]); // eslint-disable-line

  // Load sleep entry when day changes
  useEffect(() => {
    const k = dateKey(sleepDay);
    const e = sleep[k] || {};
    setSleepBed(e.bed || "22:30");
    setSleepWake(e.wake || "07:00");
    setSleepQuality(e.quality || 3);
    setSleepNotes(e.notes || "");
  }, [sleepDay]); // eslint-disable-line

  // Day data helpers
  const getDayInfo = (key) => dayData[key] || { gym:false, pool:false, mobility:false, meals:[false,false,false,false] };

  const toggleExercise = (key, field) => {
    const d = getDayInfo(key);
    saveDayData({ ...dayData, [key]: { ...d, [field]: !d[field] } });
  };
  const toggleMeal = (key, idx) => {
    const d = getDayInfo(key);
    const meals = [...(d.meals||[false,false,false,false])];
    meals[idx] = !meals[idx];
    saveDayData({ ...dayData, [key]: { ...d, meals } });
  };

  const flash = (msg) => { setSavedMsg(msg); setTimeout(() => setSavedMsg(""), 2500); };

  const handleSaveJournal = () => {
    const k = dateKey(journalDay);
    saveJournal({ ...journal, [k]: { text:journalText, mood:journalMood, savedAt:new Date().toISOString() } });
    flash("Journal saved ✓");
  };

  const handleSaveSleep = () => {
    const k = dateKey(sleepDay);
    // Calculate duration
    const [bh,bm] = sleepBed.split(":").map(Number);
    const [wh,wm] = sleepWake.split(":").map(Number);
    let mins = (wh*60+wm) - (bh*60+bm);
    if (mins < 0) mins += 1440;
    const hours = (mins/60).toFixed(1);
    saveSleep({ ...sleep, [k]: { bed:sleepBed, wake:sleepWake, quality:sleepQuality, notes:sleepNotes, hours, savedAt:new Date().toISOString() } });
    flash(`Sleep saved — ${hours}h ✓`);
  };

  // Calendar helpers
  const calDays = () => {
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    const first = new Date(y,m,1), last = new Date(y,m+1,0);
    const days = [];
    for (let i=0;i<first.getDay();i++) days.push(null);
    for (let d=1;d<=last.getDate();d++) days.push(new Date(y,m,d));
    return days;
  };

  const dayScore = (date) => {
    if (!date) return 0;
    const d = getDayInfo(dateKey(date));
    return (d.meals||[]).filter(Boolean).length + [d.gym,d.pool,d.mobility].filter(Boolean).length;
  };

  const dayColor = (score) => {
    if (score >= 6) return "#2ecc71";
    if (score >= 3) return "#d4ac0d";
    if (score >= 1) return "#e67e22";
    return null;
  };

  const specialDay = (date) => {
    if (!date) return null;
    if (isSame(date, INJURY_DATE))  return { label:"🚑 Injury",  color:"#e74c3c" };
    if (isSame(date, SURGEON_DATE)) return { label:"🏥 Surgeon", color:"#9b59b6" };
    return null;
  };

  const selKey = dateKey(calSelected);
  const selInfo = getDayInfo(selKey);
  const selScore = dayScore(calSelected);
  const selPct = Math.round((selScore/7)*100);

  const daysSinceInjury = daysBetween(INJURY_DATE, TODAY);
  const daysToSurgeon   = daysBetween(TODAY, SURGEON_DATE);
  const strongDays = Object.values(dayData).filter(d => (d.meals||[]).filter(Boolean).length + [d.gym,d.pool,d.mobility].filter(Boolean).length >= 5).length;

  // Sleep chart data (last 14 days)
  const sleepHistory = Array.from({length:14},(_,i)=>addDays(TODAY,-13+i)).map(d=>{
    const k=dateKey(d); const e=sleep[k];
    return { date:d, key:k, hours:e?parseFloat(e.hours):null, quality:e?e.quality:null, label:shortDate(d) };
  });

  // ── RENDER ──────────────────────────────────────────────────────────────────
  return (
    <div style={{ fontFamily:"-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background:"#f0f4f8", minHeight:"100vh" }}>

      {/* Save flash */}
      {savedMsg && (
        <div style={{ position:"fixed", top:16, right:16, background:"#2ecc71", color:"white", padding:"10px 18px",
          borderRadius:10, fontWeight:700, fontSize:14, zIndex:1000, boxShadow:"0 4px 12px rgba(0,0,0,0.2)" }}>
          {savedMsg}
        </div>
      )}

      {/* Header */}
      <div style={{ background:"linear-gradient(135deg,#1a3a5c 0%,#2d6a9f 100%)", color:"white", padding:"22px 16px 14px" }}>
        <div style={{ fontSize:11, letterSpacing:2, textTransform:"uppercase", opacity:0.7, marginBottom:3 }}>
          Ankle Recovery · Finn
        </div>
        <h1 style={{ margin:0, fontSize:22, fontWeight:800 }}>Recovery Dashboard</h1>
        <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
          {[
            [`🚑 Day ${daysSinceInjury} since injury`],
            [daysToSurgeon >= 0 ? `🏥 ${daysToSurgeon} days to surgeon` : "🏥 Surgeon appt passed"],
            [`✅ ${strongDays} strong days`],
          ].map(([txt],i)=>(
            <div key={i} style={{ background:"rgba(255,255,255,0.15)", borderRadius:8, padding:"5px 10px", fontSize:12 }}>{txt}</div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", overflowX:"auto", background:"white", borderBottom:"2px solid #e2e8f0" }}>
        {TABS.map(t=>(
          <button key={t} onClick={()=>setTab(t)} style={{
            padding:"11px 13px", border:"none", background:"none", cursor:"pointer",
            fontWeight: tab===t ? 700 : 500, fontSize:13, whiteSpace:"nowrap",
            color: tab===t ? "#2d6a9f" : "#718096",
            borderBottom: tab===t ? "3px solid #2d6a9f" : "3px solid transparent",
          }}>{t}</button>
        ))}
      </div>

      <div style={{ padding:"14px 14px 80px", maxWidth:720, margin:"0 auto" }}>

        {/* ══ OVERVIEW ══ */}
        {tab==="Overview" && (
          <div>
            <h2 style={{ color:"#1a3a5c", fontSize:17, marginTop:4 }}>What's injured</h2>
            {OVERVIEW.injury.map((x,i)=>(
              <div key={i} style={{ background:"white", borderRadius:10, padding:"11px 14px", marginBottom:7, borderLeft:"4px solid #e74c3c" }}>
                <div style={{ fontWeight:700, fontSize:13 }}>{x.label}</div>
                <div style={{ fontSize:12, color:"#4a5568", marginTop:2 }}>{x.detail}</div>
              </div>
            ))}
            <h2 style={{ color:"#1a3a5c", fontSize:17 }}>Recovery phases</h2>
            {OVERVIEW.phases.map((p,i)=>(
              <div key={i} style={{ background:"white", borderRadius:10, padding:"11px 14px", marginBottom:7, borderLeft:`4px solid ${p.color}`, display:"flex", gap:12, alignItems:"center" }}>
                <div style={{ background:p.color, color:"white", borderRadius:6, padding:"3px 9px", fontSize:11, fontWeight:700, whiteSpace:"nowrap" }}>{p.phase}</div>
                <div>
                  <div style={{ fontWeight:700, fontSize:13 }}>{p.label}</div>
                  <div style={{ fontSize:11, color:"#718096" }}>{p.dates}</div>
                </div>
              </div>
            ))}
            <h2 style={{ color:"#1a3a5c", fontSize:17 }}>Stats</h2>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
              {[
                {v:"May 2",    l:"Injury date"},
                {v:"6'0\"",   l:"Height"},
                {v:"125 kg",  l:"Start weight"},
                {v:"~37",     l:"BMI"},
                {v:"Jul 3",   l:"Surgeon appt"},
                {v:"~2,000",  l:"Daily kcal target"},
              ].map((s,i)=>(
                <div key={i} style={{ background:"white", borderRadius:10, padding:"12px 8px", textAlign:"center" }}>
                  <div style={{ fontSize:16, fontWeight:800, color:"#2d6a9f" }}>{s.v}</div>
                  <div style={{ fontSize:10, color:"#718096", marginTop:2 }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div style={{ background:"linear-gradient(135deg,#1a3a5c,#2d6a9f)", borderRadius:12, padding:16, color:"white", marginTop:14 }}>
              <div style={{ fontWeight:800, fontSize:15, marginBottom:8 }}>🎯 The goal</div>
              <div style={{ fontSize:13, lineHeight:1.8, opacity:0.9 }}>
                You're 20 — healing capacity is excellent. Pool exercise + high-protein eating at 2,000 kcal/day + seated gym work means you can walk into your surgeon's appointment on July 3rd lighter and stronger. Every day counts.
              </div>
            </div>
          </div>
        )}

        {/* ══ MEAL PLAN ══ */}
        {tab==="Meal Plan" && (
          <div>
            <div style={{ background:"#ebf8ff", borderRadius:10, padding:"11px 13px", marginBottom:14, borderLeft:"4px solid #2d6a9f" }}>
              <div style={{ fontWeight:700, marginBottom:5, color:"#1a3a5c", fontSize:13 }}>Daily principles</div>
              {MEAL_PLAN.principles.map((p,i)=><div key={i} style={{ fontSize:12, color:"#2d3748", marginBottom:3 }}>✓ {p}</div>)}
            </div>
            <div style={{ display:"flex", gap:7, overflowX:"auto", marginBottom:12, paddingBottom:4 }}>
              {MEAL_PLAN.days.map((d,idx)=>(
                <button key={idx} onClick={()=>setMealDay(idx)} style={{
                  padding:"7px 13px", borderRadius:20, border:"2px solid",
                  borderColor: mealDay===idx ? "#2d6a9f" : "#e2e8f0",
                  background: mealDay===idx ? "#2d6a9f" : "white",
                  color: mealDay===idx ? "white" : "#4a5568",
                  fontWeight:600, fontSize:12, cursor:"pointer", whiteSpace:"nowrap"
                }}>{d.day.slice(0,3)}</button>
              ))}
            </div>
            {MEAL_PLAN.days[mealDay].meals.map((meal,idx)=>(
              <Accordion key={idx} title={meal.name} sub={`${meal.kcal} kcal · ${meal.protein}g protein`}>
                <div style={{ marginTop:10 }}>
                  <div style={{ fontWeight:700, fontSize:11, color:"#2d6a9f", marginBottom:5 }}>INGREDIENTS</div>
                  {meal.ingredients.map((x,i)=><div key={i} style={{ fontSize:12, color:"#4a5568", padding:"2px 0" }}>• {x}</div>)}
                </div>
                <div style={{ marginTop:10 }}>
                  <div style={{ fontWeight:700, fontSize:11, color:"#2d6a9f", marginBottom:5 }}>METHOD</div>
                  <div style={{ fontSize:12, color:"#4a5568", lineHeight:1.65 }}>{meal.instructions}</div>
                </div>
              </Accordion>
            ))}
            <div style={{ background:"#f0fff4", borderRadius:10, padding:"10px 12px", fontSize:12, color:"#276749", marginTop:4 }}>
              💧 Drink 3–4 litres of water every day.
            </div>
          </div>
        )}

        {/* ══ EXERCISE ══ */}
        {tab==="Exercise" && (
          <div>
            <div style={{ background:"#fff5f5", borderRadius:10, padding:"10px 12px", marginBottom:14, borderLeft:"4px solid #e74c3c", fontSize:12 }}>
              🔴 Consult your surgeon on July 3rd before progressing any exercise.
            </div>
            {EXERCISES.map((cat,ci)=>(
              <div key={ci} style={{ marginBottom:18 }}>
                <div style={{ background:cat.bg, borderRadius:10, padding:"11px 13px", marginBottom:8, borderLeft:`4px solid ${cat.color}` }}>
                  <div style={{ fontWeight:800, fontSize:14, color:cat.color }}>{cat.category}</div>
                  <div style={{ fontSize:12, color:"#4a5568", marginTop:3 }}>{cat.note}</div>
                </div>
                {cat.items.map((ex,ei)=>(
                  <Accordion key={ei} title={ex.name} sub={`${ex.sets} · ${ex.intensity}`} color={cat.color}>
                    <div style={{ marginTop:10 }}>
                      <div style={{ fontWeight:700, fontSize:11, color:cat.color, marginBottom:4 }}>HOW TO DO IT</div>
                      <div style={{ fontSize:12, color:"#4a5568", lineHeight:1.65 }}>{ex.howto}</div>
                    </div>
                    <div style={{ marginTop:10, background:"#fff8e1", borderRadius:8, padding:"8px 10px" }}>
                      <div style={{ fontWeight:700, fontSize:11, color:"#b7791f", marginBottom:3 }}>⚠️ CAUTION</div>
                      <div style={{ fontSize:12, color:"#744210" }}>{ex.caution}</div>
                    </div>
                    <div style={{ marginTop:8, background:"#f0fff4", borderRadius:8, padding:"8px 10px" }}>
                      <div style={{ fontWeight:700, fontSize:11, color:"#276749", marginBottom:3 }}>✓ BENEFIT</div>
                      <div style={{ fontSize:12, color:"#22543d" }}>{ex.benefit}</div>
                    </div>
                  </Accordion>
                ))}
              </div>
            ))}
            <Card>
              <div style={{ fontWeight:800, fontSize:14, color:"#1a3a5c", marginBottom:10 }}>📅 Weekly schedule</div>
              {[
                {day:"Mon",plan:"Gym: Upper body + Core (seated)"},
                {day:"Tue",plan:"Pool: Deep water running + Pull buoy laps"},
                {day:"Wed",plan:"Home: Mobility + rest (ice + elevate)"},
                {day:"Thu",plan:"Gym: Upper body (alternate exercises)"},
                {day:"Fri",plan:"Pool: Upper body laps + flutter kicks"},
                {day:"Sat",plan:"Active rest: mobility, crutch walking"},
                {day:"Sun",plan:"Full rest + meal prep"},
              ].map((s,i)=>(
                <div key={i} style={{ display:"flex", gap:10, padding:"7px 0", borderBottom:i<6?"1px solid #f0f4f8":"none", alignItems:"center" }}>
                  <div style={{ fontWeight:700, fontSize:12, color:"#2d6a9f", width:30 }}>{s.day}</div>
                  <div style={{ fontSize:12, color:"#4a5568" }}>{s.plan}</div>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* ══ TIPS ══ */}
        {tab==="Tips" && (
          <div>
            {TIPS.map((t,i)=>(
              <Card key={i} style={{ display:"flex", gap:12 }}>
                <div style={{ fontSize:24 }}>{t.icon}</div>
                <div>
                  <div style={{ fontWeight:700, fontSize:13, color:"#1a3a5c", marginBottom:3 }}>{t.title}</div>
                  <div style={{ fontSize:12, color:"#4a5568", lineHeight:1.6 }}>{t.detail}</div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* ══ CALENDAR ══ */}
        {tab==="Calendar" && (
          <div>
            {/* Month nav */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <button onClick={()=>setCalMonth(new Date(calMonth.getFullYear(),calMonth.getMonth()-1,1))}
                style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontWeight:700 }}>←</button>
              <div style={{ fontWeight:800, fontSize:15, color:"#1a3a5c" }}>
                {calMonth.toLocaleDateString("en-NZ",{month:"long",year:"numeric"})}
              </div>
              <button onClick={()=>setCalMonth(new Date(calMonth.getFullYear(),calMonth.getMonth()+1,1))}
                style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontWeight:700 }}>→</button>
            </div>

            {/* Legend */}
            <div style={{ display:"flex", gap:10, marginBottom:10, flexWrap:"wrap" }}>
              {[["#2ecc71","6+ tasks"],["#d4ac0d","3+ tasks"],["#e67e22","1+ tasks"]].map(([c,l])=>(
                <div key={l} style={{ display:"flex", alignItems:"center", gap:4, fontSize:11, color:"#4a5568" }}>
                  <div style={{ width:10, height:10, borderRadius:"50%", background:c }}/>{l}
                </div>
              ))}
            </div>

            {/* Day headers */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2, marginBottom:3 }}>
              {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d=>(
                <div key={d} style={{ textAlign:"center", fontSize:11, fontWeight:700, color:"#718096", padding:"3px 0" }}>{d}</div>
              ))}
            </div>

            {/* Grid */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3 }}>
              {calDays().map((date,i)=>{
                if (!date) return <div key={i}/>;
                const sp = specialDay(date);
                const sc = dayScore(date);
                const col = dayColor(sc);
                const isToday = isSame(date, TODAY);
                const isSel = isSame(date, calSelected);
                return (
                  <button key={i} onClick={()=>setCalSelected(date)} style={{
                    background: isSel ? "#2d6a9f" : (col||"white"),
                    border: sp ? `2px solid ${sp.color}` : isToday ? "2px solid #2d6a9f" : "1px solid #e2e8f0",
                    borderRadius:8, padding:"5px 2px", cursor:"pointer", minHeight:44,
                    display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:1
                  }}>
                    <span style={{ fontSize:12, fontWeight:isToday?800:600, color:isSel?"white":col?"#1a202c":"#2d3748" }}>
                      {date.getDate()}
                    </span>
                    {sp && <span style={{ fontSize:8, color:isSel?"white":sp.color, fontWeight:700, lineHeight:1 }}>{sp.label.split(" ")[0]}</span>}
                    {sc>0 && !sp && <span style={{ fontSize:9, color:isSel?"white":"#4a5568" }}>{sc}/7</span>}
                  </button>
                );
              })}
            </div>

            {/* Selected day checklist */}
            <Card style={{ marginTop:14 }}>
              <div style={{ fontWeight:800, fontSize:14, color:"#1a3a5c", marginBottom:3 }}>{longDate(calSelected)}</div>
              {isSame(calSelected, INJURY_DATE) && <div style={{ background:"#fff5f5", borderRadius:8, padding:"7px 10px", marginBottom:10, fontSize:12, color:"#c53030" }}>🚑 Day of injury — May 2, 2025</div>}
              {isSame(calSelected, SURGEON_DATE) && <div style={{ background:"#faf5ff", borderRadius:8, padding:"7px 10px", marginBottom:10, fontSize:12, color:"#6b46c1" }}>🏥 Surgeon appointment — July 3, 2025</div>}

              <div style={{ fontWeight:700, fontSize:12, color:"#4a5568", marginBottom:7, marginTop:6 }}>Exercise</div>
              <div style={{ display:"flex", gap:7, flexWrap:"wrap", marginBottom:12 }}>
                {[{k:"gym",l:"💪 Gym",c:"#7d3cae"},{k:"pool",l:"🏊 Pool",c:"#1a6fa8"},{k:"mobility",l:"🏠 Mobility",c:"#1e8449"}].map(({k,l,c})=>(
                  <Tag key={k} color={c} filled={!!selInfo[k]} onClick={()=>toggleExercise(selKey,k)}>{selInfo[k]?"✓":"○"} {l}</Tag>
                ))}
              </div>

              <div style={{ fontWeight:700, fontSize:12, color:"#4a5568", marginBottom:7 }}>Meals</div>
              <div style={{ display:"flex", gap:7, flexWrap:"wrap", marginBottom:12 }}>
                {MEAL_NAMES.map((n,i)=>(
                  <Tag key={i} color="#2d6a9f" filled={!!(selInfo.meals||[])[i]} onClick={()=>toggleMeal(selKey,i)}>
                    {(selInfo.meals||[])[i]?"✓":"○"} {n}
                  </Tag>
                ))}
              </div>

              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:"#718096", marginBottom:5 }}>
                <span>Day completion</span>
                <span style={{ fontWeight:700, color: selPct>=80?"#2ecc71":selPct>=40?"#d4ac0d":"#e67e22" }}>{selPct}% ({selScore}/7)</span>
              </div>
              <ProgressBar pct={selPct} color={selPct>=80?"#2ecc71":selPct>=40?"#d4ac0d":"#e67e22"}/>
            </Card>

            {/* Progress stats */}
            <Card>
              <div style={{ fontWeight:800, fontSize:14, color:"#1a3a5c", marginBottom:10 }}>📊 Overall progress</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
                {[{v:daysSinceInjury,l:"Days since injury",c:"#e74c3c"},{v:Math.max(0,daysToSurgeon),l:"Days to surgeon",c:"#9b59b6"},{v:strongDays,l:"Strong days",c:"#2ecc71"}].map((s,i)=>(
                  <div key={i} style={{ textAlign:"center", background:"#f8fafc", borderRadius:8, padding:"10px 4px" }}>
                    <div style={{ fontSize:20, fontWeight:800, color:s.c }}>{s.v}</div>
                    <div style={{ fontSize:10, color:"#718096", marginTop:2, lineHeight:1.3 }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* ══ SLEEP ══ */}
        {tab==="Sleep" && (
          <div>
            <div style={{ fontWeight:800, fontSize:18, color:"#1a3a5c", marginBottom:3 }}>Sleep Tracker</div>
            <div style={{ fontSize:13, color:"#718096", marginBottom:14 }}>Log when you wake up each morning. Good sleep is critical for bone and ligament healing.</div>

            {/* Date nav */}
            <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:14 }}>
              <button onClick={()=>setSleepDay(addDays(sleepDay,-1))}
                style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:8, padding:"8px 12px", cursor:"pointer", fontWeight:700 }}>←</button>
              <div style={{ flex:1, background:"white", borderRadius:8, padding:"9px 12px", textAlign:"center", fontSize:13, fontWeight:700, color:"#1a3a5c", border:"1px solid #e2e8f0" }}>
                {isSame(sleepDay,TODAY) ? "Today — " : ""}{shortDate(sleepDay)}
              </div>
              <button onClick={()=>setSleepDay(addDays(sleepDay,1))}
                style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:8, padding:"8px 12px", cursor:"pointer", fontWeight:700 }}>→</button>
            </div>

            <Card>
              <div style={{ fontWeight:700, fontSize:14, color:"#1a3a5c", marginBottom:12 }}>🌙 When did you go to bed?</div>
              <input type="time" value={sleepBed} onChange={e=>setSleepBed(e.target.value)}
                style={{ width:"100%", padding:"12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:18, textAlign:"center", fontFamily:"inherit", color:"#1a3a5c", fontWeight:700 }}/>
            </Card>

            <Card>
              <div style={{ fontWeight:700, fontSize:14, color:"#1a3a5c", marginBottom:12 }}>☀️ When did you wake up?</div>
              <input type="time" value={sleepWake} onChange={e=>setSleepWake(e.target.value)}
                style={{ width:"100%", padding:"12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:18, textAlign:"center", fontFamily:"inherit", color:"#1a3a5c", fontWeight:700 }}/>
              {/* Duration preview */}
              {(() => {
                const [bh,bm] = sleepBed.split(":").map(Number);
                const [wh,wm] = sleepWake.split(":").map(Number);
                let mins = (wh*60+wm)-(bh*60+bm);
                if (mins<0) mins+=1440;
                const h = (mins/60).toFixed(1);
                const col = parseFloat(h)>=8?"#2ecc71":parseFloat(h)>=6?"#d4ac0d":"#e74c3c";
                return (
                  <div style={{ marginTop:12, background:"#f8fafc", borderRadius:8, padding:"10px", textAlign:"center" }}>
                    <span style={{ fontSize:22, fontWeight:800, color:col }}>{h}h</span>
                    <span style={{ fontSize:13, color:"#718096", marginLeft:6 }}>of sleep</span>
                    <div style={{ fontSize:11, color:col, fontWeight:600, marginTop:3 }}>
                      {parseFloat(h)>=8?"Great — ideal for healing":parseFloat(h)>=7?"Good — try for 8+ hrs":parseFloat(h)>=6?"Okay — aim for more":"Needs improvement — sleep is critical for healing"}
                    </div>
                  </div>
                );
              })()}
            </Card>

            <Card>
              <div style={{ fontWeight:700, fontSize:14, color:"#1a3a5c", marginBottom:12 }}>Sleep quality</div>
              <div style={{ display:"flex", justifyContent:"space-between", gap:5 }}>
                {["😞","😕","😐","🙂","😄"].map((m,i)=>(
                  <button key={i} onClick={()=>setSleepQuality(i+1)} style={{
                    flex:1, padding:"9px 3px", borderRadius:10,
                    border:`2px solid ${sleepQuality===i+1?"#2d6a9f":"#e2e8f0"}`,
                    background: sleepQuality===i+1?"#ebf8ff":"white", cursor:"pointer",
                    display:"flex", flexDirection:"column", alignItems:"center", gap:3
                  }}>
                    <span style={{ fontSize:20 }}>{m}</span>
                    <span style={{ fontSize:9, color:"#718096", fontWeight:600 }}>
                      {["Poor","Bad","Okay","Good","Great"][i]}
                    </span>
                  </button>
                ))}
              </div>
            </Card>

            <Card>
              <div style={{ fontWeight:700, fontSize:14, color:"#1a3a5c", marginBottom:8 }}>Notes (optional)</div>
              <textarea value={sleepNotes} onChange={e=>setSleepNotes(e.target.value)}
                placeholder="e.g. Woke up twice. Ankle throbbing. Elevated foot all night and it helped."
                style={{ width:"100%", minHeight:80, border:"1px solid #e2e8f0", borderRadius:8, padding:10,
                  fontSize:13, color:"#2d3748", lineHeight:1.6, resize:"vertical", fontFamily:"inherit",
                  outline:"none", boxSizing:"border-box" }}/>
            </Card>

            <button onClick={handleSaveSleep} style={{
              width:"100%", padding:14, background:"linear-gradient(135deg,#1a3a5c,#2d6a9f)",
              color:"white", border:"none", borderRadius:10, fontWeight:800, fontSize:15, cursor:"pointer", marginBottom:16
            }}>💾 Save Sleep Entry</button>

            {/* Sleep history chart */}
            {sleepHistory.some(d=>d.hours!==null) && (
              <Card>
                <div style={{ fontWeight:800, fontSize:14, color:"#1a3a5c", marginBottom:12 }}>📈 Last 14 nights</div>
                <div style={{ display:"flex", alignItems:"flex-end", gap:3, height:80, marginBottom:8 }}>
                  {sleepHistory.map((d,i)=>{
                    const h = d.hours||0;
                    const maxH = 10;
                    const pct = Math.min((h/maxH)*100, 100);
                    const col = h>=8?"#2ecc71":h>=6?"#d4ac0d":h>0?"#e74c3c":"#e2e8f0";
                    return (
                      <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
                        <div style={{ fontSize:8, color:"#718096", fontWeight:600 }}>{h>0?`${h}h`:""}</div>
                        <div style={{ width:"100%", background:col, borderRadius:"3px 3px 0 0", height:`${pct}%`, minHeight:h>0?4:0, transition:"height 0.3s" }}/>
                      </div>
                    );
                  })}
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:9, color:"#a0aec0" }}>
                  <span>{sleepHistory[0].label}</span>
                  <span>{sleepHistory[13].label}</span>
                </div>
                {/* Averages */}
                {(() => {
                  const logged = sleepHistory.filter(d=>d.hours!==null);
                  const avgH = logged.length ? (logged.reduce((s,d)=>s+d.hours,0)/logged.length).toFixed(1) : null;
                  const avgQ = logged.length ? (logged.reduce((s,d)=>s+(d.quality||3),0)/logged.length).toFixed(1) : null;
                  return avgH ? (
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:10 }}>
                      <div style={{ background:"#f8fafc", borderRadius:8, padding:"8px", textAlign:"center" }}>
                        <div style={{ fontSize:18, fontWeight:800, color:"#2d6a9f" }}>{avgH}h</div>
                        <div style={{ fontSize:10, color:"#718096" }}>avg sleep</div>
                      </div>
                      <div style={{ background:"#f8fafc", borderRadius:8, padding:"8px", textAlign:"center" }}>
                        <div style={{ fontSize:18, fontWeight:800, color:"#2d6a9f" }}>{MOODS[Math.round(avgQ)-1]}</div>
                        <div style={{ fontSize:10, color:"#718096" }}>avg quality</div>
                      </div>
                    </div>
                  ) : null;
                })()}
              </Card>
            )}

            {/* Past sleep entries */}
            {Object.keys(sleep).length > 0 && (
              <div style={{ marginTop:4 }}>
                <div style={{ fontWeight:800, fontSize:14, color:"#1a3a5c", marginBottom:10 }}>Recent entries</div>
                {Object.entries(sleep).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7).map(([k,e])=>{
                  const d = new Date(k+"T12:00:00");
                  const isCurrent = k===dateKey(sleepDay);
                  return (
                    <div key={k} onClick={()=>setSleepDay(d)} style={{
                      background:isCurrent?"#ebf8ff":"white", borderRadius:10, padding:"11px 13px", marginBottom:7,
                      cursor:"pointer", border:isCurrent?"2px solid #2d6a9f":"1px solid #e2e8f0",
                      display:"flex", justifyContent:"space-between", alignItems:"center"
                    }}>
                      <div>
                        <div style={{ fontWeight:700, fontSize:13, color:"#1a3a5c" }}>
                          {d.toLocaleDateString("en-NZ",{weekday:"short",day:"numeric",month:"short"})}
                        </div>
                        <div style={{ fontSize:11, color:"#718096", marginTop:2 }}>{e.bed} → {e.wake}</div>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontSize:16, fontWeight:800, color:parseFloat(e.hours)>=8?"#2ecc71":parseFloat(e.hours)>=6?"#d4ac0d":"#e74c3c" }}>{e.hours}h</div>
                        <div style={{ fontSize:14 }}>{MOODS[(e.quality||3)-1]}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ══ JOURNAL ══ */}
        {tab==="Journal" && (
          <div>
            <div style={{ fontWeight:800, fontSize:18, color:"#1a3a5c", marginBottom:3 }}>Recovery Journal</div>
            <div style={{ fontSize:13, color:"#718096", marginBottom:14 }}>Track how you're feeling each day. Everything saves automatically.</div>

            {/* Date nav */}
            <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:14 }}>
              <button onClick={()=>setJournalDay(addDays(journalDay,-1))}
                style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:8, padding:"8px 12px", cursor:"pointer", fontWeight:700 }}>←</button>
              <div style={{ flex:1, background:"white", borderRadius:8, padding:"9px 12px", textAlign:"center", fontSize:13, fontWeight:700, color:"#1a3a5c", border:"1px solid #e2e8f0" }}>
                {isSame(journalDay,TODAY)?"Today — ":""}{shortDate(journalDay)}
              </div>
              <button onClick={()=>setJournalDay(addDays(journalDay,1))}
                style={{ background:"white", border:"1px solid #e2e8f0", borderRadius:8, padding:"8px 12px", cursor:"pointer", fontWeight:700 }}>→</button>
            </div>

            {/* Activity summary for this day */}
            {(() => {
              const k = dateKey(journalDay);
              const info = getDayInfo(k);
              const sl = sleep[k];
              const tags = [
                info.gym && "💪 Gym", info.pool && "🏊 Pool", info.mobility && "🏠 Mobility",
                ...(info.meals||[]).map((m,i)=>m?`✓ ${MEAL_NAMES[i]}`:null)
              ].filter(Boolean);
              return (
                <div style={{ background:"#f8fafc", borderRadius:10, padding:"11px 13px", marginBottom:12, fontSize:12 }}>
                  <div style={{ fontWeight:700, color:"#4a5568", marginBottom:6 }}>This day at a glance</div>
                  {sl && <div style={{ marginBottom:5, color:"#2d6a9f", fontWeight:600 }}>😴 Sleep: {sl.hours}h ({sl.bed}→{sl.wake}) {MOODS[(sl.quality||3)-1]}</div>}
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                    {tags.length>0 ? tags.map((t,i)=>(
                      <span key={i} style={{ background:"#2d6a9f", color:"white", padding:"3px 8px", borderRadius:12, fontSize:11, fontWeight:600 }}>{t}</span>
                    )) : <span style={{ color:"#a0aec0", fontStyle:"italic" }}>No activity logged — use Calendar & Sleep tabs</span>}
                  </div>
                </div>
              );
            })()}

            {/* Mood */}
            <Card>
              <div style={{ fontWeight:700, fontSize:14, color:"#1a3a5c", marginBottom:10 }}>How are you feeling today?</div>
              <div style={{ display:"flex", justifyContent:"space-between", gap:5 }}>
                {MOODS.map((m,i)=>(
                  <button key={i} onClick={()=>setJournalMood(i+1)} style={{
                    flex:1, padding:"9px 3px", borderRadius:10,
                    border:`2px solid ${journalMood===i+1?"#2d6a9f":"#e2e8f0"}`,
                    background: journalMood===i+1?"#ebf8ff":"white", cursor:"pointer",
                    display:"flex", flexDirection:"column", alignItems:"center", gap:3
                  }}>
                    <span style={{ fontSize:20 }}>{m}</span>
                    <span style={{ fontSize:9, color:"#718096", fontWeight:600 }}>{MOOD_LABELS[i]}</span>
                  </button>
                ))}
              </div>
            </Card>

            {/* Entry */}
            <Card>
              <div style={{ fontWeight:700, fontSize:14, color:"#1a3a5c", marginBottom:6 }}>Journal entry</div>
              <div style={{ fontSize:12, color:"#718096", marginBottom:8 }}>Pain levels, how exercise felt, what you ate, anything on your mind.</div>
              <textarea value={journalText} onChange={e=>setJournalText(e.target.value)}
                placeholder="e.g. Pain was a 4/10 today. Did pool session — felt great in the water. Ate well, stuck to the meal plan. Ankle less swollen than yesterday. Feeling more positive."
                style={{ width:"100%", minHeight:140, border:"1px solid #e2e8f0", borderRadius:8, padding:10,
                  fontSize:13, color:"#2d3748", lineHeight:1.6, resize:"vertical", fontFamily:"inherit",
                  outline:"none", boxSizing:"border-box" }}/>
            </Card>

            <button onClick={handleSaveJournal} style={{
              width:"100%", padding:14, background:"linear-gradient(135deg,#1a3a5c,#2d6a9f)",
              color:"white", border:"none", borderRadius:10, fontWeight:800, fontSize:15, cursor:"pointer", marginBottom:16
            }}>💾 Save Entry</button>

            {/* Past entries */}
            {Object.keys(journal).length>0 && (
              <div>
                <div style={{ fontWeight:800, fontSize:14, color:"#1a3a5c", marginBottom:10 }}>Past entries</div>
                {Object.entries(journal).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,10).map(([k,e])=>{
                  const d = new Date(k+"T12:00:00");
                  const isCur = k===dateKey(journalDay);
                  return (
                    <div key={k} onClick={()=>setJournalDay(d)} style={{
                      background:isCur?"#ebf8ff":"white", borderRadius:10, padding:"11px 13px", marginBottom:8,
                      cursor:"pointer", border:isCur?"2px solid #2d6a9f":"1px solid #e2e8f0"
                    }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
                        <div style={{ fontWeight:700, fontSize:13, color:"#1a3a5c" }}>
                          {d.toLocaleDateString("en-NZ",{weekday:"short",day:"numeric",month:"short"})}
                        </div>
                        <div style={{ fontSize:18 }}>{MOODS[(e.mood||3)-1]}</div>
                      </div>
                      {e.text && (
                        <div style={{ fontSize:12, color:"#4a5568", lineHeight:1.5, overflow:"hidden",
                          display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical" }}>
                          {e.text}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
