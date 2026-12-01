// Geometria esquemática das cinco regiões (lon, lat). Simplificada de propósito:
// serve para navegar, não para medir. Gera o SVG usado em /mapa/.
const R = {
  norte: [[-73.5,-9.5],[-73.5,-7.5],[-70,-4.5],[-69.8,1],[-67,2.2],[-64,4],[-60,5],[-56,2.3],[-52,4],[-50,1.5],[-48.5,-1],[-48.3,-5],[-48.2,-9],[-47.4,-12.5],[-50,-13],[-51.5,-10.5],[-54,-9.5],[-58,-9],[-60,-13],[-64,-12.5],[-66,-10],[-70,-11]],
  nordeste: [[-48.5,-1],[-44,-2.3],[-41,-2.8],[-37,-4.5],[-35,-5.5],[-34.8,-8],[-36.5,-10.5],[-38.5,-13],[-39,-16],[-41,-16],[-43,-15.5],[-44.5,-14.5],[-46,-13.5],[-47.4,-12.5],[-48.2,-9],[-48.3,-5]],
  "centro-oeste": [[-60,-13],[-58,-9],[-54,-9.5],[-51.5,-10.5],[-50,-13],[-47.4,-12.5],[-46,-13.5],[-44.5,-14.5],[-43,-15.5],[-43.5,-16],[-46,-17.5],[-48,-19],[-51,-20],[-53,-21],[-53,-22.2],[-54.2,-23],[-55.5,-23.4],[-57.6,-22.2],[-58,-20],[-57.5,-17.8],[-58.4,-16.3],[-60,-15]],
  sudeste: [[-43,-15.5],[-41,-16],[-39,-16],[-39.7,-18.5],[-40.9,-21.3],[-41,-21.8],[-42,-22.9],[-44.5,-23.4],[-46.5,-24.3],[-48,-25.3],[-48.5,-24.3],[-50,-24],[-51,-22.9],[-53,-22.2],[-53,-21],[-51,-20],[-48,-19],[-46,-17.5],[-43.5,-16]],
  sul: [[-48,-25.3],[-48.5,-27],[-48.8,-28.5],[-50,-29.5],[-51.2,-31],[-53.4,-33.7],[-57.6,-30.2],[-56,-28.2],[-53.8,-27],[-54.5,-25.6],[-54.6,-24],[-54.2,-23],[-53,-22.2],[-51,-22.9],[-50,-24],[-48.5,-24.3]]
};
const ROTULOS = { norte: [-62,-4], nordeste: [-41,-8], "centro-oeste": [-54,-16], sudeste: [-45,-20.2], sul: [-52,-28] };
const COR = { norte: "var(--reg-norte)", nordeste: "var(--reg-nordeste)", "centro-oeste": "var(--reg-centro-oeste)", sudeste: "var(--reg-sudeste)", sul: "var(--reg-sul)" };
const px = ([lo, la]) => [((lo + 74) * 10).toFixed(1), ((5.5 - la) * 10).toFixed(1)];

export function svgMapa(regioes) {
  const nome = Object.fromEntries(regioes.map((r) => [r.id, r.name]));
  const paths = Object.entries(R).map(([id, pts]) =>
    `<path class="reg" data-regiao="${id}" role="button" tabindex="0" aria-pressed="false" aria-label="Região ${nome[id]}" fill="${COR[id]}" d="M${pts.map((p) => px(p).join(",")).join("L")}Z"/>`).join("");
  const textos = Object.entries(ROTULOS).map(([id, p]) => { const [x, y] = px(p); return `<text x="${x}" y="${y}" text-anchor="middle">${nome[id]}</text>`; }).join("");
  return `<svg class="mapa-brasil" viewBox="0 0 400 400" role="group" aria-label="Mapa esquemático do Brasil com as cinco regiões. Toque numa região para ver os dados.">${paths}${textos}</svg>`;
}
