export function calculateProfileCompletion(user) {
  if (!user) return 0;
  const fields = [
    'avatarUrl',
    'aboutMe',
    'profession',
    'experience',
    'skills',
    'languagesKnown',
    'serviceCharges',
    'serviceArea',
    'idProofUrl'
  ];
  let completed = 0;
  fields.forEach(f => {
    if (user[f] && typeof user[f] === 'string' && user[f].trim() !== '') {
      completed++;
    }
  });
  return Math.round((completed / fields.length) * 100);
}
