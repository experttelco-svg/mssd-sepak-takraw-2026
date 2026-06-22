const TEAM_NAMES = [
  'SK Taman Nirwana A', 'SK Bandar Teknologi A', 'SK Bandar Bukit Mahkota A',
  'SK Batu Sembilan A', 'SK Tasek Permai A', 'SK Dusun Nanding A',
  'SK Bandar Seri Putra A', 'SRAI BBBangi A', 'Seri ABIM Sungai Ramal A',
  'SK Bandar Tasik Kesuma A', 'SK Bukit Raya A', 'SK Seksyen 7 A',
  'SK Kantan Permai A', 'SK Kajang A', 'SK Desa Baiduri A',
  'SK Taman Rakan A', 'SK Beranang A', 'SK Semenyih A',
  'SK BTHO', 'SK Dusun Tua A', 'SK Taming Jaya A',
  'SK Leftenan Adnan A', 'SK Ampang Campuran A', 'Sri Al-Amin Bangi A',
  'SK Taman Kosas A', 'SK Dusun Nanding B', 'SK Sri Jelok A',
  'SK Rinching Hilir A', 'SK Bandar Rinching A', 'SK Lembah Jaya A',
  'SK Taman Tasik A', 'SK Semenyih B', 'SK Cheras Jaya A',
  'SK Jalan Enam A', 'SK TAAM A', 'SK Taman Jasmin A',
  'SK Kantan Permai B', 'SK Bandar Sunway Semenyih A', 'SK Taman Pelangi Semenyih A',
  'SK BTHO 2 A', 'SK Batu Sembilan B', 'Sri Ilmi Ampang',
  'SK Bandar Bukit Mahkota B', 'SK Kantan Permai C', 'SK Beranang B',
  'SK Cheras Jaya B', 'SK Bandar Bukit Mahkota C', 'SK Jalan Enam B',
  'SK Beranang C', 'SK Seksyen 7 B', 'SK Bandar Rinching B',
  'SK Sri Jelok B', 'SK Bandar Seri Putra B', 'SK Taman Kosas B',
  'SK Leftenan Adnan B', 'Seri ABIM Sungai Ramal B', 'SK Bangi',
  'SK Taman Nirwana B', 'SK Semenyih C', 'SK Dusun Nanding C',
  'SK Dusun Tua B', 'SK Taman Tasik B', 'SK Batu Sembilan C',
  'SK Tasek Permai B', 'SK Lembah Jaya B', 'SK Desa Baiduri B',
  'Sri Al-Amin Bangi B', 'Seri ABIM Sungai Ramal C', 'SK Taming Jaya B',
  'SK Bukit Raya B', 'SK Bandar Sunway Semenyih B', 'SK BTHO 2 B',
  'SRAI BBBangi B', 'SK Bandar Tasik Kesuma B', 'SK TAAM B',
  'SK Taman Rakan B', 'SK Bandar Seri Putra C', 'SK Rinching Hilir B',
  'SK Bandar Teknologi B', 'SK Pandan Indah', 'SK Desa Baiduri C',
  'SK Taman Pelangi Semenyih B', 'SK Taman Jasmin B', 'SK Sri Jelok C',
  'SK Ampang Campuran B', 'SK Sungai Lui', 'SK Kajang B',
];

const COLORS = ['#18d5ff', '#8b5cf6', '#f8c94c', '#19e68c', '#ff5f86', '#6f8dff'];

export function initials(name) {
  return name.replace(/^SK\s/, '').split(/\s+/).slice(0, 2).map((part) => part[0]).join('');
}

export function seedData() {
  const schoolNames = [...new Set(TEAM_NAMES.map((name) => name.replace(/\s([ABC])$/, '')))];
  const schools = schoolNames.map((name, index) => ({
    id: `school-${index + 1}`,
    name,
    color: COLORS[index % COLORS.length],
    logo: '',
  }));

  const teams = TEAM_NAMES.map((name, index) => {
    const suffixMatch = name.match(/\s([ABC])$/);
    const suffix = suffixMatch?.[1] || '';
    const schoolName = suffix ? name.slice(0, -2) : name;
    const school = schools.find((item) => item.name === schoolName);
    return {
      id: `team-${index + 1}`,
      schoolId: school.id,
      name,
      suffix,
      logo: '',
      color: school.color,
    };
  });

  const groups = Array.from({ length: Math.ceil(teams.length / 3) }, (_, index) => ({
    id: `group-${index + 1}`,
    name: `Kumpulan ${index + 1}`,
    teamIds: teams.slice(index * 3, index * 3 + 3).map((team) => team.id),
  }));

  const matches = groups.flatMap((group, groupIndex) => {
    const [a, b, c] = group.teamIds;
    const pairs = [[a, b], [b, c], [a, c]];
    return pairs.map(([homeId, awayId], roundIndex) => {
      const seq = groupIndex * 3 + roundIndex;
      const statusCycle = 'Menunggu';
      const startHour = 8 + Math.floor(seq / 9);
      const minute = (seq % 3) * 20;
      return {
        id: `match-${seq + 1}`,
        groupId: group.id,
        round: roundIndex + 1,
        homeId,
        awayId,
        court: ['A', 'B', 'C'][seq % 3],
        time: `${String(startHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
        status: statusCycle,
        homeScore: '',
        awayScore: '',
      };
    });
  });

  return {
    schools,
    teams,
    groups,
    matches,
    activities: [
      { id: 1, time: '10:42', text: 'Keputusan Kumpulan 3 dikemas kini', type: 'result' },
      { id: 2, time: '10:35', text: 'Perlawanan bermula di Gelanggang B', type: 'live' },
      { id: 3, time: '10:20', text: 'SK Bandar Seri Putra A menang 21–17', type: 'win' },
      { id: 4, time: '10:05', text: 'Jadual Gelanggang C dikemas kini', type: 'schedule' },
    ],
    settings: {
      date: '22 - 26 JUN 2026',
      location: 'DEWAN BERLIAN SK BANDAR SERI PUTRA',
      courts: 3,
    },
  };
}

export function calculateStandings(data) {
  const rows = Object.fromEntries(data.teams.map((team) => [team.id, {
    ...team, mp: 0, w: 0, l: 0, d: 0, f: 0, a: 0, gd: 0, p: 0,
  }]));
  data.matches.filter((match) => match.status === 'Tamat').forEach((match) => {
    const home = rows[match.homeId];
    const away = rows[match.awayId];
    if (!home || !away) return;
    const hs = Number(match.homeScore);
    const as = Number(match.awayScore);
    home.mp += 1; away.mp += 1;
    home.f += hs; home.a += as; away.f += as; away.a += hs;
    if (hs > as) { home.w += 1; home.p += 3; away.l += 1; }
    else if (hs < as) { away.w += 1; away.p += 3; home.l += 1; }
    else { home.d += 1; away.d += 1; home.p += 1; away.p += 1; }
  });
  return Object.values(rows).map((row) => ({ ...row, gd: row.f - row.a }))
    .sort((a, b) => b.p - a.p || b.gd - a.gd || b.f - a.f);
}
