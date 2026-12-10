# Balance-Simulation

Erzeugt mit `npm run sim` am 2026-12-10: 128 Läufe (8 je Figur, Profil und Sektor), Sektoren: hall.
Bot „first“ = ungeübt (Geschick 0,25, ohne Shop, ohne Relikte, nur Startwaffen). Bot „good“ = geübt (Geschick 1, mittlerer Shop-Ausbau, alle Waffen, Relikte).
Ziele: erster Lauf im Mittel 8–12 Minuten, guter Build überlebt 30 Minuten, keine Waffe dominiert.

## Profil first

| Figur | Ø Zeit | Median | Siege | Ø Stufe | Ø Kills | max. Gegner |
|---|---|---|---|---|---|---|
| bit | 5:44 | 6:10 | 0/8 | 21 | 1833 | 228 |
| bulwark | 11:58 | 6:49 | 1/8 | 44 | 8673 | 651 |
| prisma | 11:57 | 7:22 | 1/8 | 45 | 8956 | 499 |
| nanna | 16:25 | 11:26 | 2/8 | 61 | 13982 | 496 |
| volta | 13:02 | 8:07 | 0/8 | 47 | 9832 | 653 |
| jackpot | 7:25 | 6:16 | 0/8 | 27 | 2824 | 160 |
| kelvin | 18:36 | 29:50 | 2/8 | 69 | 17165 | 524 |
| nox | 10:28 | 6:49 | 1/8 | 37 | 6498 | 449 |
| **alle** | **11:57** | 6:49 | 7/64 | 44 | 8720 | |

Waffen (Ø Schadensanteil in Läufen, in denen sie Schaden machte; Ø Überlebenszeit, wenn am Ende im Besitz; Anzahl Läufe):

| Waffe | Ø Anteil | Ø Zeit mit Waffe | Läufe |
|---|---|---|---|
| thermo | 35 % | 30:49 | 4 |
| strike | 34 % | 7:25 | 8 |
| mortar | 29 % | 16:52 | 8 |
| cryo_evo | 23 % | 30:55 | 3 |
| scanner_evo | 23 % | 30:50 | 1 |
| chain | 23 % | 8:38 | 33 |
| slash | 21 % | 10:28 | 8 |
| chain_evo | 18 % | 30:52 | 2 |
| nanite | 17 % | 10:56 | 32 |
| cryo | 17 % | 10:16 | 30 |
| pulse | 16 % | 11:19 | 42 |
| mine | 14 % | 9:48 | 24 |
| heat | 14 % | 8:21 | 43 |
| mortar_evo | 14 % | 30:49 | 1 |
| scanner | 13 % | 12:38 | 36 |
| pulse_evo | 13 % | 29:55 | 3 |
| misc | 12 % | – | 61 |
| heat_evo | 11 % | 30:16 | 3 |
| plasmanet | 9 % | 29:23 | 6 |
| spread | 9 % | 8:03 | 34 |
| disk | 7 % | 12:06 | 33 |
| spread_evo | 5 % | 30:08 | 9 |
| orbit | 4 % | 8:10 | 40 |
| nanite_evo | 1 % | 29:37 | 8 |

Evolutionen je Lauf: 0.47, Fusionen je Lauf: 0.16. Langsamster Simulationsschritt: 19.7 ms.

## Profil good

| Figur | Ø Zeit | Median | Siege | Ø Stufe | Ø Kills | max. Gegner |
|---|---|---|---|---|---|---|
| bit | 28:53 | 30:44 | 4/8 | 109 | 27431 | 737 |
| bulwark | 30:48 | 30:47 | 8/8 | 118 | 30659 | 740 |
| prisma | 29:18 | 30:49 | 7/8 | 113 | 29352 | 576 |
| nanna | 30:42 | 30:46 | 7/8 | 115 | 29858 | 741 |
| volta | 29:55 | 30:33 | 6/8 | 117 | 30848 | 653 |
| jackpot | 27:31 | 27:51 | 3/8 | 103 | 25206 | 737 |
| kelvin | 30:43 | 30:50 | 8/8 | 122 | 32323 | 340 |
| nox | 30:35 | 30:37 | 8/8 | 122 | 32207 | 345 |
| **alle** | **29:48** | 30:38 | 51/64 | 115 | 29736 | |

Waffen (Ø Schadensanteil in Läufen, in denen sie Schaden machte; Ø Überlebenszeit, wenn am Ende im Besitz; Anzahl Läufe):

| Waffe | Ø Anteil | Ø Zeit mit Waffe | Läufe |
|---|---|---|---|
| eclipse | 33 % | 30:42 | 4 |
| chain_evo | 24 % | 29:13 | 10 |
| strike_evo | 24 % | 28:41 | 6 |
| wave_evo | 23 % | 30:48 | 11 |
| mortar_evo | 22 % | 30:44 | 16 |
| cryo_evo | 20 % | 30:56 | 3 |
| thermo | 19 % | 30:38 | 3 |
| rear_evo | 17 % | 30:40 | 5 |
| mine_evo | 17 % | 30:05 | 11 |
| strike | 17 % | 29:21 | 24 |
| misc | 17 % | – | 64 |
| scanner_evo | 16 % | 30:41 | 12 |
| pulse_evo | 14 % | 30:24 | 25 |
| wave | 14 % | 29:14 | 23 |
| botnet | 13 % | 30:39 | 8 |
| disk_evo | 12 % | 30:49 | 8 |
| mortar | 11 % | 29:55 | 31 |
| heat_evo | 11 % | 30:10 | 16 |
| cryo | 11 % | 30:52 | 10 |
| plasmanet | 10 % | 29:34 | 13 |
| slash_evo | 9 % | 30:20 | 20 |
| mine | 8 % | 29:54 | 22 |
| spread_evo | 7 % | 29:46 | 12 |
| scanner | 5 % | 29:34 | 34 |
| chain | 5 % | 30:06 | 29 |
| slash | 5 % | 29:36 | 26 |
| pulse | 5 % | 27:55 | 33 |
| orbit_evo | 5 % | 30:40 | 4 |
| heat | 5 % | 30:02 | 29 |
| rear | 4 % | 29:39 | 24 |
| worm_evo | 3 % | 30:32 | 3 |
| disk | 3 % | 29:31 | 22 |
| spread | 2 % | 28:27 | 26 |
| nanite | 2 % | 29:11 | 27 |
| nanite_evo | 2 % | 29:51 | 11 |
| worm | 1 % | 28:09 | 21 |
| orbit | 1 % | 28:31 | 31 |

Evolutionen je Lauf: 2.70, Fusionen je Lauf: 0.44. Langsamster Simulationsschritt: 24.2 ms.
