// Damerau-Levenshtein Spell Correction & Fuzzy Search Engine
// Built for PheW TuBe (Front End Engineering - II Project, Chitkara University)

export const SEARCH_KEYWORDS = [
  // Tech & Coding
  "react", "react js", "react 19", "javascript", "typescript", "python", "next js",
  "dsa", "algorithms", "data structures", "frontend", "html", "css", "tailwind",
  "chai aur code", "striver", "web development", "coding", "machine learning",
  "artificial intelligence", "sql", "database", "vite", "node js",
  
  // Creators & Channels
  "mrbeast", "samay", "samay raina", "latent", "india's got latent", "carryminati", 
  "tanmay bhat", "techno gamerz", "nikhil kamath", "mkbhd", "marques brownlee", 
  "veritasium", "kurzgesagt", "wemmbu", "raj shamani", "ranveer allahbadia",
  "rishab rikhiram sharma", "t-series", "gulzaar songs", "shemaroo filmi gaane", "bd turjoul",
  "aditya rikhari", "kishore kumar", "dev anand", "gulzar", "tips punjabi", "ammy virk", "noor chahal",
  
  // Categories & Entertainment
  "minecraft", "gaming", "gta 5", "comedy", "standup comedy", "music", "songs",
  "arijit singh", "diljit dosanjh", "lofi", "lofi hip hop", "podcast", "podcasts",
  "sports", "football", "champions league", "news", "shorts", "trending", "tutorials",
  "rama rama", "sitar", "jaan-e-jaan", "aanewala pal", "pal bhar ke liye", "mashup", "road trip",
  "surmedani", "bajre da sitta"
];

/**
 * Optimal Damerau-Levenshtein distance (accounts for insertions, deletions, substitutions, and transpositions)
 */
function damerauLevenshteinDistance(source, target) {
  if (!source) return target ? target.length : 0;
  if (!target) return source.length;

  const m = source.length;
  const n = target.length;
  const H = Array.from({ length: m + 2 }, () => new Array(n + 2).fill(0));

  const maxDist = m + n;
  H[0][0] = maxDist;
  for (let i = 0; i <= m; i++) {
    H[i + 1][0] = maxDist;
    H[i + 1][1] = i;
  }
  for (let j = 0; j <= n; j++) {
    H[0][j + 1] = maxDist;
    H[1][j + 1] = j;
  }

  const da = {};
  for (let i = 1; i <= m; i++) {
    let db = 0;
    for (let j = 1; j <= n; j++) {
      const i1 = da[target[j - 1]] || 0;
      const j1 = db;
      let cost = 1;
      if (source[i - 1] === target[j - 1]) {
        cost = 0;
        db = j;
      }

      H[i + 1][j + 1] = Math.min(
        H[i][j + 1] + 1, // deletion
        H[i + 1][j] + 1, // insertion
        H[i][j] + cost,  // substitution
        H[i1][j1] + (i - i1 - 1) + 1 + (j - j1 - 1) // transposition
      );
    }
    da[source[i - 1]] = i;
  }

  return H[m + 1][n + 1];
}

/**
 * Returns spelling suggestion if input query is misspelled
 * @param {string} query 
 * @param {Array<string>} customKeywords
 */
export function getDidYouMean(query, customKeywords = []) {
  if (!query || typeof query !== 'string') return null;
  const clean = query.trim().toLowerCase();
  if (clean.length < 3) return null;

  const dictionary = Array.from(new Set([...SEARCH_KEYWORDS, ...customKeywords]));

  // If already an exact match, no correction needed
  if (dictionary.includes(clean)) return null;

  let bestCandidate = null;
  let minDistance = Infinity;

  for (const candidate of dictionary) {
    if (candidate === clean) return null;

    // Fast check: length difference should not be wildly huge
    if (Math.abs(candidate.length - clean.length) > 3) continue;

    const dist = damerauLevenshteinDistance(clean, candidate);
    
    // Dynamic tolerance:
    // length <= 5: tolerance 1
    // length 6..9: tolerance 2
    // length >= 10: tolerance 3
    const maxTolerance = candidate.length <= 5 ? 1 : (candidate.length <= 9 ? 2 : 3);

    if (dist <= maxTolerance && dist < minDistance) {
      minDistance = dist;
      bestCandidate = candidate;
    }
  }

  if (bestCandidate && minDistance > 0) {
    return {
      original: query,
      suggested: bestCandidate,
      distance: minDistance
    };
  }

  return null;
}
