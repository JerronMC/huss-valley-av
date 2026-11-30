HUSS VALLEY v10 (Update 10) - deploy on GitHub Pages
1. Upload ALL files in this folder to the repo ROOT (index.html, style.css, core.js, game.js, ui.js, u4.js, u5.js, u6.js, u7.js, u8.js, u9.js, u10.js, manifest.json).
2. Settings > Pages > Deploy from branch > main / root.
3. Open https://USER.github.io/REPO/ on a phone (landscape). Tap once for fullscreen.
Needs internet (three.js + PeerJS from cdnjs). No Firebase / Supabase / own server.
Accounts live in the phone's localStorage (2 copies) and are never auto-deleted or logged out. Settings > Copy backup moves one to another phone.
Global chat, people list, live streams, invites and admin commands use a free PeerJS "hub" (the first player online hosts it).
Admin accounts: Jerron.

Update 4: fixed joystick, dash-only, host list (Live+Hosts tab), follow/like profiles, upgrades, titles, name colors, customize controls (Settings), 10 emotes + quick chat + speech bubbles, ping-based hitbox, bot difficulty, new modes/maps, Users-only and Bot Fight options, more admin tools. Live/host links use STUN+TURN so they work across different networks.

Update 6: fixed the Shop jumping back to the top after every purchase (scroll position is now kept). All files bumped to v6.

Update 7: Admin ban system (ban <user> <10m|2h|3d|1w|1mo|1y|perm> [reason], unban, banlist, bancheck + Ban manager card with minutes/hours/days/weeks/months/years/permanent and a Ban list with Unban buttons). 74 new shop items (skins, shirts, 18 hats, auras, name colors, titles) with filter chips. 16 new game modes. 95 admin buttons + 28 new admin commands. 57 new settings (Settings > More settings). Menus are smaller by default (Settings > Display > Menu size). Result card scrolls instead of getting cut off.
Bans reach a player when they are online (the first player online hosts the hub). A banned phone stays blocked until the ban ends or an admin unbans.

Update 8: Code Redeem (expiration in seconds/minutes/hours/days/months/years) (Play tab) and Admin Code Create (Admin tab): pick rewards (gems, diamonds, coins, discount, levels, XP, VIP, Premium), expiration (never/1 day/1 month/1 year) and a message. Codes sync over the hub like bans. Each account can use a code once. Added Log out button (Settings and ban screen). Upload u8.js too.
Fix: after Log out the login screen is reachable (so an admin can log in and unban). Non-admin accounts on a banned phone are still blocked until the ban ends or an admin unbans.
Fix: when banned, fullscreen and landscape lock are released and the ban card scrolls so the Log out button is always reachable.

Update 9 (u9.js - upload it too):
Voice: your mic now goes through echo cancel + high-pass + noise gate so only your voice is sent (no game music/sfx/background). The mic icon glows green and pulses with your voice, dims when muted; size in Settings > Update 9.
Fix: backspace/delete in all text boxes (fallback handler). Fix: Code Redeem auto-connects to the hub and retries 3x instead of "server did not answer".
Announce: animated banner with queue, sound, progress bar. Use: announce text | announce !w text (warning) | !e (event) | !g (gold).
Rematch + New game buttons on the result card for solo/bot matches. Profile picture (small thumbnail) and name color now reach other players via the hub.
Admin terminal: clear, help, history, users, codes, time, uptime. Settings: touch button size, vibration. 16 new shop skins/shirts, 5 new modes.

Update 10 (u10.js - upload it too):
Speed Record mode: Play tab > Speed Record > Start. You spawn alone, the timer starts at GO, reach the gold finish; your time is shown, saved as your best, and ranked in Leaderboards > Speed Record (accounts on the phone + players online). Retry button on the result card.
New: 8 character figures (Chibi, Bulky, Slim, Robot, Giant Head, Long Arms, Knight, Alien), 8 faces, 30 hats, 16 skins, 16 shirts, 72 name colors, 60 titles, 15 maps, 5 modes, 14 quick chats, 40 bot names + random bot designs (figure/face/hat), 12 UI themes + corner style (Settings > Update 10 look).
