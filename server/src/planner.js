// Rule-based plan generator. It returns the same shape a language model would,
// so generatePlan() can later be swapped for an API call (see README).
const MUSCLE_SPLITS = {
  2: [['chest','back','shoulders','quads','core'], ['hamstrings','glutes','biceps','triceps','calves']],
  3: [['chest','shoulders','triceps'], ['back','biceps','core'], ['quads','hamstrings','glutes','calves']],
  4: [['chest','triceps'], ['back','biceps'], ['quads','glutes','calves'], ['shoulders','hamstrings','core']],
  5: [['chest'], ['back'], ['shoulders','core'], ['quads','calves'], ['hamstrings','glutes','biceps','triceps']],
  6: [['chest','triceps'], ['back','biceps'], ['quads','calves'], ['shoulders','core'], ['hamstrings','glutes'], ['cardio','core']],
};
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const REPS = { lose_fat: { sets: 3, reps: '12-15', rest: '45-60 s' }, build_muscle: { sets: 4, reps: '8-12', rest: '60-90 s' }, general_fitness: { sets: 3, reps: '10-12', rest: '60 s' } };

function bmr(p) { // Mifflin-St Jeor
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return p.sex === 'female' ? base - 161 : base + 5;
}
function generatePlan(profile, exercises, foods) {
  const p = profile;
  for (const k of ['age','heightCm','weightKg','goal','level','daysPerWeek','equipment','sex'])
    if (!p[k]) { const e = new Error(`Profile is incomplete: ${k} is missing`); e.status = 400; throw e; }
  const days = Math.min(6, Math.max(2, p.daysPerWeek));
  const maxLevel = LEVELS.indexOf(p.level);
  const scheme = REPS[p.goal];
  const usable = exercises.filter(e => LEVELS.indexOf(e.level) <= maxLevel &&
    (p.equipment === 'gym' || ['bodyweight', 'dumbbell'].includes(e.equipment)));
  const week = MUSCLE_SPLITS[days].map((muscles, i) => {
    const perMuscle = muscles.length > 3 ? 1 : 2;
    const list = [];
    for (const m of muscles) {
      usable.filter(e => e.muscle === m).slice(0, perMuscle).forEach(e =>
        list.push({ name: e.name, muscle: m, ...(m === 'cardio' ? { sets: 1, reps: '15-20 min', rest: '-' } : scheme) }));
    }
    if (p.goal === 'lose_fat') {
      const c = usable.find(e => e.muscle === 'cardio'); if (c) list.push({ name: c.name, muscle: 'cardio', sets: 1, reps: '15 min', rest: '-' });
    }
    return { day: `Day ${i + 1}`, focus: muscles.join(' + '), exercises: list };
  });
  const tdee = bmr(p) * ({ 2: 1.3, 3: 1.375, 4: 1.45, 5: 1.55, 6: 1.65 }[days]);
  const kcal = Math.round(tdee + { lose_fat: -400, build_muscle: 300, general_fitness: 0 }[p.goal]);
  const protein = Math.round(p.weightKg * (p.goal === 'general_fitness' ? 1.6 : 2.0));
  const fat = Math.round((kcal * 0.25) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  const allowed = foods.filter(f => !p.vegetarian || (f.tags || []).includes('vegetarian'));
  const top = (cat, n) => allowed.filter(f => f.category === cat).sort((a, b) => b.protein / b.kcal - a.protein / a.kcal).slice(0, n).map(f => f.name);
  return {
    summary: `${days} training days per week for ${p.goal.replace('_', ' ')} at ${p.level} level.`,
    targets: { kcal, proteinG: protein, carbsG: carbs, fatG: fat },
    week,
    nutrition: { proteinSources: top('protein', 4).concat(top('dairy', 2)), carbSources: top('carb', 3), fatSources: top('fat', 2), vegetables: top('vegetable', 2) },
    notes: ['Targets use the Mifflin-St Jeor estimate with an activity multiplier; they are a starting point, not medical advice.',
      'Add weight or a rep when you complete all sets with good form. Re-check your weight every 2 weeks and adjust calories by 100-200.',
      p.goal === 'lose_fat' ? 'Aim for 8-10k steps a day on top of the sessions.' : 'Sleep 7-9 hours; muscle is built during recovery.'],
  };
}
module.exports = { generatePlan, source: 'rules' };
