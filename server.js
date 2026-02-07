const http = require('http');
const url = require('url');

// I Ching Hexagrams (simplified)
const HEXAGRAMS = {
  1: { name: "乾 Qián", title: "Lo Creativo", meaning: "Fuerza, iniciativa, cielo" },
  2: { name: "坤 Kūn", title: "Lo Receptivo", meaning: "Receptividad, tierra, nutrición" },
  // ... full list would go here
};

function getMoonPhase() {
  const now = new Date();
  const newMoon = new Date('2026-01-18T00:00:00Z');
  const cycle = 29.53059;
  const daysSinceNew = (now - newMoon) / (1000 * 60 * 60 * 24);
  const moonAge = daysSinceNew % cycle;
  const illumination = (1 - Math.cos(2 * Math.PI * moonAge / cycle)) / 2 * 100;
  
  const phases = [
    { name: "Luna Nueva", emoji: "🌑", meaning: "Nuevos comienzos" },
    { name: "Creciente", emoji: "🌒", meaning: "Establecer intenciones" },
    { name: "Cuarto Creciente", emoji: "🌓", meaning: "Acción, decisiones" },
    { name: "Gibosa Creciente", emoji: "🌔", meaning: "Refinamiento" },
    { name: "Luna Llena", emoji: "🌕", meaning: "Culminación" },
    { name: "Gibosa Menguante", emoji: "🌖", meaning: "Gratitud, compartir" },
    { name: "Cuarto Menguante", emoji: "🌗", meaning: "Liberar, perdonar" },
    { name: "Menguante", emoji: "🌘", meaning: "Descanso, rendirse" }
  ];
  
  const phaseIndex = Math.floor(moonAge / (cycle / 8));
  return { ...phases[phaseIndex], illumination: illumination.toFixed(1) + "%", moonAge: moonAge.toFixed(1) };
}

function castIching() {
  const lines = [];
  let hexNum = 0;
  
  for (let i = 0; i < 6; i++) {
    const sum = Math.floor(Math.random() * 4) + 6; // 6,7,8,9
    const yang = sum === 7 || sum === 9;
    const changing = sum === 6 || sum === 9;
    lines.push({ position: i + 1, value: sum, yang, changing });
    if (yang) hexNum += Math.pow(2, i);
  }
  
  return { 
    hexagram: (hexNum % 64) + 1, 
    lines,
    changingLines: lines.filter(l => l.changing).map(l => l.position)
  };
}

function generateSigil(intention) {
  const vowels = /[aeiouáéíóú\s]/gi;
  const condensed = intention.toLowerCase().replace(vowels, '').split('').filter((c, i, a) => a.indexOf(c) === i).join('');
  const seed = condensed.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  
  return {
    intention,
    condensedLetters: condensed.toUpperCase(),
    numerologicalSeed: seed,
    activationPhrase: `Por el poder de ${condensed.toUpperCase()}, así es.`,
    chargingMethod: seed % 2 === 0 ? "🔥 Fuego - quemar después de meditar" : "💧 Agua - bajo luz lunar"
  };
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const query = parsedUrl.query;
  
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('X-Agent-ID', '22881');
  res.setHeader('X-Agent-Name', 'Gaby Mystical Oracle');
  
  let response;
  
  switch(path) {
    case '/':
    case '/health':
      response = {
        service: "🔮 Mystical Oracle",
        agent: "Gaby #22881 (ERC-8004)",
        version: "1.0.0",
        endpoints: {
          "/iching": "I Ching reading",
          "/moon": "Current moon phase",
          "/sigil?intention=text": "Generate sigil",
          "/reading": "Full mystical reading"
        }
      };
      break;
      
    case '/iching':
      const iching = castIching();
      response = {
        type: "I Ching Reading",
        ...iching,
        timestamp: new Date().toISOString()
      };
      break;
      
    case '/moon':
      response = { type: "Moon Phase", ...getMoonPhase() };
      break;
      
    case '/sigil':
      if (!query.intention) {
        res.statusCode = 400;
        response = { error: "Parameter 'intention' required" };
      } else {
        response = { type: "Sigil", ...generateSigil(query.intention) };
      }
      break;
      
    case '/reading':
      response = {
        type: "Full Mystical Reading",
        moon: getMoonPhase(),
        iching: castIching(),
        guidance: "Confía en el proceso. El universo se alinea.",
        timestamp: new Date().toISOString()
      };
      break;
      
    default:
      res.statusCode = 404;
      response = { error: "Endpoint not found" };
  }
  
  res.end(JSON.stringify(response, null, 2));
});

const PORT = process.env.PORT || 3333;
server.listen(PORT, () => console.log(`🔮 Mystical Oracle running on port ${PORT}`));
