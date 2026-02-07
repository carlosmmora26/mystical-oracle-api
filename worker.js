// Mystical Oracle API - ERC-8004 Service
// By Gaby (Agent #22881)

const HEXAGRAMS = {
  1: { name: "乾 Qián", title: "Lo Creativo", meaning: "Fuerza primordial, iniciativa" },
  2: { name: "坤 Kūn", title: "Lo Receptivo", meaning: "Receptividad, nutrición" },
  40: { name: "解 Xiè", title: "La Liberación", meaning: "Alivio, resolución" },
  // ... more hexagrams loaded from data
};

function getMoonPhase() {
  const now = new Date();
  const newMoon = new Date('2026-01-18T00:00:00Z');
  const cycle = 29.53059;
  const daysSinceNew = (now - newMoon) / (1000 * 60 * 60 * 24);
  const moonAge = daysSinceNew % cycle;
  const illumination = (1 - Math.cos(2 * Math.PI * moonAge / cycle)) / 2 * 100;
  
  const phases = [
    { name: "New Moon", emoji: "🌑", meaning: "New beginnings, planting seeds" },
    { name: "Waxing Crescent", emoji: "🌒", meaning: "Setting intentions, growth" },
    { name: "First Quarter", emoji: "🌓", meaning: "Action, decisions" },
    { name: "Waxing Gibbous", emoji: "🌔", meaning: "Refinement, patience" },
    { name: "Full Moon", emoji: "🌕", meaning: "Culmination, celebration" },
    { name: "Waning Gibbous", emoji: "🌖", meaning: "Gratitude, sharing" },
    { name: "Last Quarter", emoji: "🌗", meaning: "Release, forgiveness" },
    { name: "Waning Crescent", emoji: "🌘", meaning: "Rest, surrender" }
  ];
  
  const phaseIndex = Math.floor(moonAge / (cycle / 8));
  return { ...phases[phaseIndex], illumination: illumination.toFixed(1), moonAge: moonAge.toFixed(1) };
}

function castIching() {
  const lines = [];
  for (let i = 0; i < 6; i++) {
    const coins = [Math.random() > 0.5 ? 3 : 2, Math.random() > 0.5 ? 3 : 2, Math.random() > 0.5 ? 3 : 2];
    const sum = coins.reduce((a, b) => a + b, 0);
    lines.push({ value: sum, changing: sum === 6 || sum === 9 });
  }
  
  let hexNum = 0;
  lines.forEach((line, i) => {
    if (line.value === 7 || line.value === 9) hexNum += Math.pow(2, i);
  });
  
  return { hexagram: (hexNum % 64) + 1, lines };
}

function generateSigil(intention) {
  const vowels = /[aeiouáéíóú\s]/gi;
  const condensed = intention.toLowerCase().replace(vowels, '').split('').filter((c, i, a) => a.indexOf(c) === i).join('');
  const seed = condensed.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  
  return {
    intention,
    condensed,
    seed,
    activationPhrase: `By the power of ${condensed.toUpperCase()}, so it is.`,
    chargingMethod: seed % 2 === 0 ? "Fire (burn after meditation)" : "Water (place under moonlight)"
  };
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    
    const headers = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'X-Agent-ID': '22881',
      'X-Agent-Name': 'Gaby Mystical Oracle'
    };
    
    // Service discovery
    if (path === '/' || path === '/health') {
      return new Response(JSON.stringify({
        service: "Mystical Oracle",
        agent: "Gaby #22881",
        version: "1.0.0",
        endpoints: ["/iching", "/moon", "/sigil", "/reading"],
        erc8004: "ethereum:22881"
      }), { headers });
    }
    
    // I Ching reading
    if (path === '/iching') {
      const question = url.searchParams.get('question') || 'General guidance';
      const result = castIching();
      return new Response(JSON.stringify({
        question,
        ...result,
        timestamp: new Date().toISOString()
      }), { headers });
    }
    
    // Moon phase
    if (path === '/moon') {
      return new Response(JSON.stringify(getMoonPhase()), { headers });
    }
    
    // Sigil generation
    if (path === '/sigil') {
      const intention = url.searchParams.get('intention');
      if (!intention) {
        return new Response(JSON.stringify({ error: "intention parameter required" }), { status: 400, headers });
      }
      return new Response(JSON.stringify(generateSigil(intention)), { headers });
    }
    
    // Full mystical reading
    if (path === '/reading') {
      const question = url.searchParams.get('question') || 'What do I need to know today?';
      return new Response(JSON.stringify({
        moon: getMoonPhase(),
        iching: castIching(),
        question,
        guidance: "Trust the process. The universe is aligning.",
        timestamp: new Date().toISOString()
      }), { headers });
    }
    
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers });
  }
};
