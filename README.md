# 🏙️ Stadtbauercity

Multiplayer-Echtzeit-Stadtbauspiel im Browser — inspiriert von SimCity, gemacht für Kinder (und Mini PCs).

## Spielen

```bash
docker compose up --build
```

Dann im Browser öffnen: `http://<IP-des-Mini-PCs>:8051` (z. B. auf dem iPad `http://192.168.1.50:8051`).
Einfach Name eingeben und mitspielen — alle sehen dieselbe Stadt in Echtzeit.

## Spielprinzip

- **Eine gemeinsame Stadt** mit 4 Stadtteilen (Namen sind anklickbar und änderbar)
- **Freies Bauen** in Echtzeit mit anderen Spielern
- Gebäude: Wohnhäuser, Hochhaus, Straße, Kraftwerk, Wasserwerk, Strommast, Park, Schule, Polizei, Feuerwehr, Laden, Fabrik, Rathaus
- Kraftwerk/Wasserwerk versorgen Gebäude im Umkreis mit Strom/Wasser, Strommasten verlängern die Reichweite
- Wohnhäuser zahlen Steuern, Gewerbe bringt Geld, Parks/Schulen erhöhen die Zufriedenheit
- Zufällig brennt mal ein Haus — die Feuerwehr löscht im Umkreis automatisch

## Technik

- Reiner Node.js-Server **ohne externe Abhängigkeiten** (WebSocket-Protokoll selbst implementiert) — dadurch kleiner Docker-Build und wenig Last auf dem Mini PC
- Frontend: reines HTML/CSS/JS, handgezeichnete SVG-Sprites, touch-optimiert für iPads

## Entwicklung lokal

```bash
npm start        # startet auf http://localhost:8080
```
