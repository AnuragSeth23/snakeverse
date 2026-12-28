/* i18n.js  ("i18n" is short for internationalisation: 18 letters between i and n)
   Translations. The English text is the key, so t('Play Game') returns the
   phrase in the chosen language, or the English if there is no translation.
   {n} and similar marks are filled in from the second argument.
   Each line below is:  English | Hindi | Spanish */
const I18n = (() => {
  const lines = `
Classic Pixel Snake|क्लासिक पिक्सेल साँप|Serpiente píxel clásica
Classic Phone Green|क्लासिक फ़ोन हरा|Verde teléfono clásico
Boss Slayer|बॉस विजेता|Vencejefes
Defeat a boss|एक बॉस को हराएँ|Derrota a un jefe
Boss Hunter|बॉस शिकारी|Cazajefes
Defeat 5 bosses|5 बॉस हराएँ|Derrota a 5 jefes
Veteran|अनुभवी|Veterano
Reach player level 10|खिलाड़ी लेवल 10 तक पहुँचें|Llega al nivel de jugador 10
Fully Grown|पूरा बड़ा|Adulta del todo
Evolve a snake to its last stage|किसी साँप को आख़िरी रूप तक पहुँचाएँ|Lleva una serpiente a su última etapa
Shield used|शील्ड इस्तेमाल हुई|Escudo usado
Level up! You are level {n}|लेवल बढ़ा! अब आप लेवल {n} हैं|¡Subes de nivel! Eres nivel {n}
{name} evolved!|{name} का रूप बदला!|¡{name} ha evolucionado!
Player {n} wins!|खिलाड़ी {n} जीता!|¡Gana el jugador {n}!
Draw|बराबरी|Empate
Rounds won so far|अब तक जीते राउंड|Rondas ganadas
Next round|अगला राउंड|Siguiente ronda
Reset score|स्कोर मिटाएँ|Borrar marcador
Score reset|स्कोर मिट गया|Marcador borrado
Boss defeated!|बॉस हार गया!|¡Jefe derrotado!
You beat {name}. A stronger boss is waiting.|आपने {name} को हराया। अगला बॉस और ताक़तवर है।|Venciste a {name}. Te espera un jefe más fuerte.
Next boss|अगला बॉस|Siguiente jefe
The boss got you.|बॉस ने आपको पकड़ लिया।|El jefe te atrapó.
You touched venom.|आप ज़हर से छू गए।|Tocaste el veneno.
Shield|शील्ड|Escudo
OK|ठीक है|Vale
Reach player level {n}|खिलाड़ी लेवल {n} पर खुलेगा|Llega al nivel de jugador {n}
SnakeVerse is installed on this device.|SnakeVerse इस डिवाइस पर इंस्टॉल है।|SnakeVerse está instalado en este dispositivo.
Install from the browser menu|ब्राउज़र मेनू से इंस्टॉल करें|Instala desde el menú del navegador
Open the menu and choose Install or Add to Home screen.|मेनू खोलकर Install या Add to Home screen चुनें।|Abre el menú y elige Instalar o Añadir a pantalla de inicio.
Installing works on the website, not when opened as a file.|इंस्टॉल वेबसाइट पर होता है, फ़ाइल खोलने पर नहीं।|Se instala desde la web, no abriendo el archivo.
Eat the blue orbs to hurt the boss. Avoid its body and the green venom.|नीले गोले खाकर बॉस को चोट दें। उसके शरीर और हरे ज़हर से बचें।|Come los orbes azules para herir al jefe. Evita su cuerpo y el veneno verde.
Player 1: W A S D. Player 2: arrow keys.|खिलाड़ी 1: W A S D। खिलाड़ी 2: तीर वाले बटन।|Jugador 1: W A S D. Jugador 2: flechas.
Each player has a pad. You can also swipe your half of the board.|हर खिलाड़ी के अपने बटन हैं। अपने आधे बोर्ड पर स्वाइप भी कर सकते हैं।|Cada jugador tiene sus botones. También puedes deslizar en tu mitad.
Player 1|खिलाड़ी 1|Jugador 1
Player 2|खिलाड़ी 2|Jugador 2
Shadow Fang|शैडो फ़ैंग|Colmillo Sombrío
Inferno|इन्फ़र्नो|Infierno
Iron Coil|आयरन कॉइल|Espiral de Hierro
Stormscale|स्टॉर्मस्केल|Escama Tormenta
Void Dragon|वॉइड ड्रैगन|Dragón del Vacío
Star Fruit|स्टार फ्रूट|Carambola
+7 points and 10 XP|+7 अंक और 10 XP|+7 puntos y 10 XP
Dragon Fruit|ड्रैगन फ्रूट|Fruta del dragón
Gives a random power-up|कोई एक पावर-अप देता है|Da un poder al azar
Boss Orb|बॉस ऑर्ब|Orbe del jefe
Damages the boss|बॉस को चोट देता है|Daña al jefe
Boss Battle|बॉस की लड़ाई|Batalla con jefe
Eat orbs to hurt a rival snake, or bite its tail. Dodge its venom. You have 3 lives.|ऑर्ब खाकर या पूँछ काटकर दुश्मन साँप को चोट दें। ज़हर से बचें। आपके पास 3 जानें हैं।|Come orbes o muerde la cola del rival para herirlo. Esquiva su veneno. Tienes 3 vidas.
Two Players|दो खिलाड़ी|Dos jugadores
Two snakes on one device. Make the other one crash. First to win the round scores.|एक डिवाइस पर दो साँप। दूसरे को टकराने पर मजबूर करें और राउंड जीतें।|Dos serpientes en un dispositivo. Haz chocar a la otra y gana la ronda.
Hatchling|नन्हा साँप|Cría
Crawler|रेंगने वाला|Reptador
Hunter|शिकारी|Cazador
Viper|वाइपर|Víbora
Python|अजगर|Pitón
Cobra Master|कोबरा मास्टर|Maestro cobra
Dragon Lord|ड्रैगन लॉर्ड|Señor dragón
Snake Legend|साँपों का महारथी|Leyenda serpiente
Baby|शिशु|Bebé
Young|किशोर|Joven
Adult|वयस्क|Adulta
Elder|बुज़ुर्ग|Anciana
Mythic|दिव्य|Mítica
Plain look|सादा रूप|Aspecto simple
Golden back marks|पीठ पर सुनहरे निशान|Marcas doradas
Glowing aura|चमकता घेरा|Aura brillante
Sparkling scales|झिलमिलाते शल्क|Escamas brillantes
Crown|ताज|Corona
Survive one crash without losing length.|एक टक्कर से बचें, लंबाई भी नहीं घटेगी।|Sobrevive a un choque sin perder longitud.
Magnet|चुंबक|Imán
Pulls in food up to 2 squares away for 10 seconds.|10 सेकंड तक 2 खाने दूर का खाना खींचता है।|Atrae comida a 2 casillas durante 10 segundos.
Ghost|भूत|Fantasma
Pass through your tail and the outer wall for 6 seconds.|6 सेकंड तक अपनी पूँछ और बाहरी दीवार के पार जाएँ।|Atraviesa tu cola y el muro exterior 6 segundos.
Double|दोगुना|Doble
Double points for 15 seconds.|15 सेकंड तक दोगुने अंक।|Puntos dobles durante 15 segundos.
Slow motion|धीमी गति|Cámara lenta
Slows the game for 8 seconds.|8 सेकंड तक गेम धीमा करता है।|Ralentiza el juego 8 segundos.
Bronze|कांस्य|Bronce
Silver|रजत|Plata
Gold|स्वर्ण|Oro
Lv {n}|Lv {n}|Nv {n}
Developed by {name}|डेवलपर: {name}|Desarrollado por {name}
About|परिचय|Acerca de
Privacy Policy|गोपनीयता नीति|Privacidad
Last stage|आख़िरी रूप|Última etapa
Design my snake|अपना साँप बनाएँ|Diseñar mi serpiente
Snakes grow up as they eat. Each stage looks better and earns 5% more coins.|साँप खाकर बड़े होते हैं। हर रूप ज़्यादा सुंदर है और 5% ज़्यादा सिक्के देता है।|Las serpientes crecen al comer. Cada etapa luce mejor y da un 5% más de monedas.
Boss {n}|बॉस {n}|Jefe {n}
Personal bests|आपके रिकॉर्ड|Récords personales
Next level: {n} coins and 1 {power}|अगला लेवल: {n} सिक्के और 1 {power}|Siguiente nivel: {n} monedas y 1 {power}
Food, score, time and wins all give XP.|खाना, स्कोर, समय और जीत, सबसे XP मिलता है।|La comida, los puntos, el tiempo y las victorias dan XP.
Ranks|रैंक|Rangos
Snake evolution|साँप का विकास|Evolución
{n} food|{n} खाना|{n} comidas
Power-ups|पावर-अप|Poderes
Use them during a game with the buttons or keys 1 to 5. Each kind works once per game.|गेम के दौरान बटन या 1 से 5 दबाकर इस्तेमाल करें। हर पावर-अप एक गेम में एक बार चलता है।|Úsalos en la partida con los botones o las teclas 1 a 5. Cada uno sirve una vez por partida.
Buy {name}|{name} ख़रीदें|Comprar {name}
You also get them from Dragon Fruit and new levels.|ये ड्रैगन फ्रूट और नए लेवल से भी मिलते हैं।|También los dan la fruta del dragón y los niveles nuevos.
Collection|संग्रह|Colección
Food collection|खाने का संग्रह|Colección de comida
Eat 10, 50 and 200 of each food to earn bronze, silver and gold.|हर खाना 10, 50 और 200 बार खाकर कांस्य, रजत और स्वर्ण पाएँ।|Come 10, 50 y 200 de cada una para ganar bronce, plata y oro.
Complete|पूरा|Completa
Any colour|कोई भी रंग|Cualquier color
My Snake|मेरा साँप|Mi serpiente
Your own colours, pattern and eyes.|आपके अपने रंग, डिज़ाइन और आँखें।|Tus colores, dibujo y ojos.
Use this snake|यह साँप चुनें|Usar esta serpiente
Surprise me|कुछ भी बनाएँ|Sorpréndeme
Body colour|शरीर का रंग|Color del cuerpo
Pattern colour|डिज़ाइन का रंग|Color del dibujo
Pattern|डिज़ाइन|Dibujo
Eyes|आँखें|Ojos
Plain|सादा|Liso
Stripes|धारियाँ|Rayas
Spots|धब्बे|Manchas
Diamonds|हीरे|Rombos
Bands|पट्टियाँ|Bandas
Zigzag|ज़िगज़ैग|Zigzag
Round|गोल|Redondos
Big|बड़ी|Grandes
Cobra|कोबरा|Cobra
Sleepy|नींद भरी|Dormidos
Angry|ग़ुस्से वाली|Enfadados
Robot|रोबोट|Robot
Created & Developed By|निर्माता और डेवलपर|Creado y desarrollado por
App information|ऐप की जानकारी|Información de la app
Release year|रिलीज़ वर्ष|Año
Snakes|साँप|Serpientes
Languages|भाषाएँ|Idiomas
Install the app|ऐप इंस्टॉल करें|Instalar la app
In Safari, tap Share, then Add to Home Screen.|Safari में Share दबाएँ, फिर Add to Home Screen।|En Safari, toca Compartir y luego Añadir a pantalla de inicio.
Adds an icon to your device and works without internet.|डिवाइस पर आइकन जुड़ेगा और बिना इंटरनेट भी चलेगा।|Añade un icono a tu dispositivo y funciona sin internet.
Android app|Android ऐप|App para Android
Download Android app|Android ऐप डाउनलोड करें|Descargar app Android
Install|इंस्टॉल करें|Instalar
Contact|संपर्क|Contacto
Developer|डेवलपर|Desarrollador
Contact links will be added here.|संपर्क लिंक यहाँ जोड़े जाएँगे।|Los enlaces de contacto se añadirán aquí.
Button size|बटन का आकार|Tamaño de botones
Graphics|ग्राफ़िक्स|Gráficos
High|उच्च|Altos
Battery saver|बैटरी सेवर|Ahorro de batería
Auto lowers the detail if the game is not smooth.|गेम अटके तो ऑटो बारीकी कम कर देता है।|Auto baja el detalle si el juego no va fluido.
Aurora Snake|ऑरोरा साँप|Serpiente aurora
Northern lights ripple along its back.|पीठ पर उत्तरी रोशनी लहराती है।|Auroras boreales ondulan en su lomo.
Phoenix Snake|फ़ीनिक्स साँप|Serpiente fénix
Feathers of fire and a burning crest.|आग के पंख और जलती कलगी।|Plumas de fuego y cresta ardiente.
Royal Snake|शाही साँप|Serpiente real
Purple velvet, gold trim, ruby crown.|बैंगनी मख़मल, सुनहरी किनारी, माणिक ताज।|Terciopelo morado, ribete de oro y corona de rubí.
Use a power-up|पावर-अप इस्तेमाल करें|Usar un poder
W A S D / Arrow keys|W A S D / तीर वाले बटन|W A S D / Flechas
Your save was damaged. The last good copy was restored.|आपका सेव ख़राब था। पिछली सही कॉपी लगा दी गई।|Tu partida estaba dañada. Se restauró la última copia buena.
Your save was damaged and could not be read. Starting fresh.|आपका सेव ख़राब था और पढ़ा नहीं जा सका। नई शुरुआत।|Tu partida estaba dañada y no se pudo leer. Empiezas de cero.
Back|वापस|Atrás
Daily gift|रोज़ का तोहफ़ा|Regalo diario
Daily missions|आज के मिशन|Misiones diarias
Coins|सिक्के|Monedas
Ultimate Snake Game|सबसे शानदार साँप गेम|El juego de la serpiente definitivo
Continue|जारी रखें|Continuar
Score|स्कोर|Puntos
New Game|नया गेम|Nueva partida
Play Game|खेलें|Jugar
Best|सर्वश्रेष्ठ|Récord
Main menu|मुख्य मेनू|Menú principal
Unlock with: {name}|ऐसे खुलेगा: {name}|Se abre con: {name}
Select Snake|साँप चुनें|Elegir serpiente
Selected|चुना हुआ|Elegida
Tap to select|चुनने के लिए दबाएँ|Toca para elegir
Themes|थीम|Temas
Game Modes|गेम मोड|Modos de juego
Challenges|चुनौतियाँ|Retos
Random challenge|कोई भी चुनौती|Reto al azar
Settings|सेटिंग|Ajustes
Game data|गेम डेटा|Datos del juego
Reset all game data|सारा गेम डेटा मिटाएँ|Borrar todos los datos
Erases scores, coins, snakes and settings on this device.|इस डिवाइस से स्कोर, सिक्के, साँप और सेटिंग मिट जाएँगे।|Borra puntos, monedas, serpientes y ajustes de este dispositivo.
Reset|मिटाएँ|Borrar
Changes save by themselves.|बदलाव अपने आप सेव होते हैं।|Los cambios se guardan solos.
This browser is blocking storage, so progress will be lost when you close the page.|यह ब्राउज़र डेटा सेव नहीं करने दे रहा, पेज बंद करने पर प्रगति मिट जाएगी।|Este navegador bloquea el almacenamiento: perderás el progreso al cerrar la página.
Achievements|उपलब्धियाँ|Logros
Unlocks {name}|{name} खुलेगा|Desbloquea {name}
Local leaderboard|लोकल लीडरबोर्ड|Clasificación local
Best scores on this device. This is not an online leaderboard.|इस डिवाइस के सबसे अच्छे स्कोर। यह ऑनलाइन लीडरबोर्ड नहीं है।|Mejores puntos en este dispositivo. No es una clasificación en línea.
Player|खिलाड़ी|Jugador
Mode|मोड|Modo
Length|लंबाई|Longitud
Date|तारीख|Fecha
No scores here yet.|यहाँ अभी कोई स्कोर नहीं है।|Aún no hay puntuaciones.
Statistics|आँकड़े|Estadísticas
Best score|सर्वश्रेष्ठ स्कोर|Mejor puntuación
Average score|औसत स्कोर|Puntuación media
Games played|खेले गए गेम|Partidas jugadas
Longest snake|सबसे लंबा साँप|Serpiente más larga
Food eaten|खाया गया खाना|Comida ingerida
Playtime|खेलने का समय|Tiempo de juego
Highest level|सबसे ऊँचा लेवल|Nivel máximo
Last 20 games|पिछले 20 गेम|Últimas 20 partidas
Highest bar: {n} points. Newest on the right.|सबसे ऊँची पट्टी: {n} अंक। नया गेम दाईं ओर।|Barra más alta: {n} puntos. La más reciente, a la derecha.
Play a game and your scores will show up here.|एक गेम खेलें, आपके स्कोर यहाँ दिखेंगे।|Juega una partida y verás aquí tus puntos.
Food collected|जमा किया खाना|Comida recogida
Game history|गेम इतिहास|Historial
Level|लेवल|Nivel
Time|समय|Tiempo
No games yet.|अभी कोई गेम नहीं।|Aún no hay partidas.
Player profile|खिलाड़ी प्रोफ़ाइल|Perfil del jugador
Player name|खिलाड़ी का नाम|Nombre del jugador
Favourite snake|पसंदीदा साँप|Serpiente favorita
Progress|प्रगति|Progreso
{n} squares|{n} खाने|{n} casillas
Unlocked snakes|खुले हुए साँप|Serpientes desbloqueadas
Three new missions every day. Progress counts in any game.|हर दिन तीन नए मिशन। हर गेम गिना जाता है।|Tres misiones nuevas cada día. Cuenta cualquier partida.
Claimed|मिल गया|Cobrada
Claim {n}|{n} लें|Cobrar {n}
Your gift is ready.|आपका तोहफ़ा तैयार है।|Tu regalo está listo.
Collected. Come back tomorrow.|मिल गया। कल फिर आएँ।|Recogido. Vuelve mañana.
Open|खोलें|Abrir
How to Play|कैसे खेलें|Cómo jugar
The basics|शुरुआती बातें|Lo básico
Steer the snake to the food. Each bite makes it one square longer.|साँप को खाने तक ले जाएँ। हर बार वह एक खाना लंबा होता है।|Lleva la serpiente a la comida. Cada bocado la alarga una casilla.
Hitting a wall or your own body ends the game, unless the mode says otherwise.|दीवार या अपने शरीर से टकराने पर गेम ख़त्म, जब तक मोड में छूट न हो।|Chocar con un muro o contigo termina la partida, salvo que el modo diga otra cosa.
Every 5 foods you go up a level and the snake speeds up.|हर 5 खाने पर लेवल बढ़ता है और साँप तेज़ होता है।|Cada 5 comidas subes de nivel y la serpiente acelera.
Spend coins on new snakes and themes.|सिक्कों से नए साँप और थीम खोलें।|Gasta monedas en serpientes y temas nuevos.
Play the tutorial|ट्यूटोरियल खेलें|Jugar el tutorial
Controls|कंट्रोल|Controles
Food|खाना|Comida
Tips|सुझाव|Consejos
About Game|गेम के बारे में|Acerca del juego
A modern take on the snake game many of us first played on a small green phone screen.|उस साँप वाले गेम का नया रूप, जो हममें से कई लोगों ने फ़ोन की छोटी हरी स्क्रीन पर खेला था।|Una versión moderna del juego que muchos conocimos en la pequeña pantalla verde de un teléfono.
Made with HTML, CSS and JavaScript on a canvas. No libraries. The pictures and sounds are drawn and played by code.|HTML, CSS और JavaScript से कैनवस पर बना है। कोई लाइब्रेरी नहीं। चित्र और आवाज़ें कोड से बनती हैं।|Hecho con HTML, CSS y JavaScript sobre un lienzo. Sin bibliotecas. El código crea las imágenes y los sonidos.
Your progress stays in this browser. Clearing browser data removes it.|आपकी प्रगति इसी ब्राउज़र में रहती है। ब्राउज़र डेटा मिटाने पर वह हट जाएगी।|Tu progreso se guarda en este navegador. Se pierde si borras sus datos.
Version|संस्करण|Versión
Full screen|फ़ुल स्क्रीन|Pantalla completa
Pause|रोकें|Pausa
Achievement: {name}|उपलब्धि: {name}|Logro: {name}
+{n} coins|+{n} सिक्के|+{n} monedas
New snake: {name}|नया साँप: {name}|Serpiente nueva: {name}
Choose it in Select Snake|इसे साँप चुनें में देखें|Búscala en Elegir serpiente
You have a saved game|आपका एक गेम सेव है|Tienes una partida guardada
Starting a new game deletes it.|नया गेम शुरू करने पर वह मिट जाएगा।|Si empiezas otra, se borrará.
Continue saved game|सेव किया गेम जारी रखें|Continuar la guardada
Start new game|नया गेम शुरू करें|Empezar otra
The saved game could not be opened.|सेव किया गेम नहीं खुल सका।|No se pudo abrir la partida guardada.
Paused|रुका हुआ|En pausa
Resume|फिर शुरू करें|Reanudar
Restart|दोबारा शुरू करें|Reiniciar
Save and exit|सेव करके बाहर जाएँ|Guardar y salir
End run|गेम ख़त्म करें|Terminar partida
Go!|चलो!|¡Ya!
Level {n}|लेवल {n}|Nivel {n}
Bonus round!|बोनस राउंड!|¡Ronda extra!
10 seconds. Nothing can hurt you.|10 सेकंड। कोई टक्कर नहीं लगेगी।|10 segundos. Nada puede dañarte.
Spare life used|एक जान इस्तेमाल हुई|Vida extra usada
Crash! 10 seconds lost|टक्कर! 10 सेकंड गए|¡Choque! Pierdes 10 segundos
Mission complete|मिशन पूरा|Misión cumplida
Challenge complete|चुनौती पूरी|Reto superado
Perfect game|बेदाग़ गेम|Partida perfecta
Well played|बहुत बढ़िया|Bien jugado
Game over|गेम ओवर|Fin de la partida
New best for {mode}|{mode} में नया रिकॉर्ड|Nuevo récord en {mode}
earned|मिले|ganadas
Local rank {n}|लोकल रैंक {n}|Puesto local {n}
Next challenge|अगली चुनौती|Siguiente reto
Play again|फिर खेलें|Jugar otra vez
Change mode|मोड बदलें|Cambiar modo
Home|होम|Inicio
Faster!|तेज़!|¡Más rápido!
Slower|धीमा|Más lento
Skip|छोड़ें|Saltar
Locked|बंद है|Bloqueada
You need {n} more coins. Play games and finish missions to earn them.|आपको {n} सिक्के और चाहिए। गेम खेलें और मिशन पूरे करें।|Te faltan {n} monedas. Juega y completa misiones para ganarlas.
Unlock it for {n} coins? You have {have}.|{n} सिक्कों में खोलें? आपके पास {have} हैं।|¿Desbloquear por {n} monedas? Tienes {have}.
Unlock|खोलें|Desbloquear
Not now|अभी नहीं|Ahora no
Game saved|गेम सेव हो गया|Partida guardada
Press Continue to carry on.|आगे खेलने के लिए जारी रखें दबाएँ।|Pulsa Continuar para seguir.
Unlocked: {name}|खुल गया: {name}|Desbloqueado: {name}
Come back every day for a bigger gift.|हर दिन आएँ, तोहफ़ा बढ़ता जाएगा।|Vuelve cada día por un regalo mayor.
Day {n}|दिन {n}|Día {n}
Collect {n} coins|{n} सिक्के लें|Recoger {n} monedas
Close|बंद करें|Cerrar
Reset all game data?|सारा गेम डेटा मिटाएँ?|¿Borrar todos los datos?
This erases scores, coins, snakes, achievements and settings. It cannot be undone.|इससे स्कोर, सिक्के, साँप, उपलब्धियाँ और सेटिंग मिट जाएँगे। इसे वापस नहीं लाया जा सकता।|Borra puntos, monedas, serpientes, logros y ajustes. No se puede deshacer.
Keep my data|मेरा डेटा रखें|Conservar mis datos
Erase everything|सब मिटाएँ|Borrar todo
All game data was erased.|सारा गेम डेटा मिटा दिया गया।|Se borraron todos los datos.
Full screen is not available here.|यहाँ फ़ुल स्क्रीन उपलब्ध नहीं है।|La pantalla completa no está disponible aquí.
Try opening the game in its own browser tab.|गेम को अलग ब्राउज़र टैब में खोलकर देखें।|Prueba a abrir el juego en su propia pestaña.
Double points!|दोगुने अंक!|¡Puntos dobles!
Shorter!|छोटा हो गया!|¡Más corta!
Eat {n} × {food}|{food} × {n} खाएँ|Come {n} × {food}
Eat {n} foods|{n} बार खाना खाएँ|Come {n} comidas
Score {n} points|{n} अंक बनाएँ|Consigue {n} puntos
Grow to {n} squares|{n} खाने जितना लंबा बनें|Crece hasta {n} casillas
Survive {n} seconds|{n} सेकंड टिकें|Sobrevive {n} segundos
Time limit: {n} seconds|समय सीमा: {n} सेकंड|Tiempo límite: {n} segundos
Score {n} points in one game|एक गेम में {n} अंक बनाएँ|Consigue {n} puntos en una partida
Play {n} games|{n} गेम खेलें|Juega {n} partidas
Reach level {n}|लेवल {n} तक पहुँचें|Llega al nivel {n}
Play a game of {mode}|{mode} मोड में एक गेम खेलें|Juega una partida de {mode}
Win a challenge|एक चुनौती जीतें|Gana un reto
Gameplay|गेमप्ले|Juego
Game speed|गेम की रफ़्तार|Velocidad
Fine-tune speed|रफ़्तार थोड़ी बदलें|Ajuste fino de velocidad
Difficulty|कठिनाई|Dificultad
Hard speeds up sooner and pays 50% more coins.|कठिन में रफ़्तार जल्दी बढ़ती है और 50% ज़्यादा सिक्के मिलते हैं।|Difícil acelera antes y da un 50 % más de monedas.
Wall collision|दीवार से टक्कर|Choque con muros
Off lets the snake pass through the outer wall. No Wall and Zen always do.|बंद करने पर साँप बाहरी दीवार के पार जाता है। बिना दीवार और ज़ेन में हमेशा ऐसा होता है।|Si lo apagas, cruzas el muro exterior. Sin muros y Zen siempre lo permiten.
Board|बोर्ड|Tablero
Board size|बोर्ड का आकार|Tamaño del tablero
Custom width|अपनी चौड़ाई|Ancho propio
Custom height|अपनी ऊँचाई|Alto propio
Board shape|बोर्ड की आकृति|Forma del tablero
Maze and Challenge use their own boards.|भूलभुलैया और चुनौती के अपने बोर्ड हैं।|Laberinto y Reto usan sus propios tableros.
Grid|ग्रिड|Cuadrícula
Sound|आवाज़|Sonido
Sound effects|साउंड इफ़ेक्ट|Efectos de sonido
Effects volume|इफ़ेक्ट की आवाज़|Volumen de efectos
Background music|बैकग्राउंड संगीत|Música de fondo
Music volume|संगीत की आवाज़|Volumen de la música
Vibration|वाइब्रेशन|Vibración
Works on phones that support it.|जिन फ़ोन में सुविधा है, उनमें चलेगा।|Funciona en los teléfonos compatibles.
Swipe sensitivity|स्वाइप संवेदनशीलता|Sensibilidad al deslizar
On-screen buttons|स्क्रीन के बटन|Botones en pantalla
Display|दिखावट|Pantalla
Appearance|रूप|Apariencia
Animations|एनिमेशन|Animaciones
Show score|स्कोर दिखाएँ|Mostrar puntos
Language|भाषा|Idioma
Classic|क्लासिक|Clásico
The original. Eat, grow, and stay off the walls and your own tail.|असली गेम। खाएँ, बढ़ें, दीवार और अपनी पूँछ से बचें।|El original. Come, crece y evita los muros y tu cola.
Endless|अंतहीन|Sin fin
One spare life, and another every 5 levels. A crash costs half your length.|एक अतिरिक्त जान, और हर 5 लेवल पर एक और। टक्कर में आधी लंबाई जाती है।|Una vida extra y otra cada 5 niveles. Un choque cuesta media longitud.
Time Challenge|समय चुनौती|Contrarreloj
90 seconds on the clock. Golden Apples and Diamonds add 3. A crash costs 10.|90 सेकंड का समय। सुनहरा सेब और हीरा 3 जोड़ते हैं। टक्कर में 10 जाते हैं।|90 segundos. Manzanas doradas y diamantes suman 3. Un choque resta 10.
Survival|सर्वाइवल|Supervivencia
New rocks drop at every level and the speed climbs quickly.|हर लेवल पर नए पत्थर गिरते हैं और रफ़्तार तेज़ी से बढ़ती है।|Caen rocas en cada nivel y la velocidad sube rápido.
Speed|रफ़्तार|Velocidad máxima
Nearly double speed from the start. Every food is worth double points.|शुरू से लगभग दोगुनी रफ़्तार। हर खाने पर दोगुने अंक।|Casi el doble de rápido desde el inicio. Cada comida vale el doble.
Wall|दीवार|Muros
Walls stand inside the board, and the layout changes at every level.|बोर्ड के अंदर दीवारें हैं, जो हर लेवल पर बदलती हैं।|Hay muros dentro del tablero y cambian en cada nivel.
Maze|भूलभुलैया|Laberinto
Hunt for food through corridors. Every game builds a new maze.|गलियारों में खाना खोजें। हर गेम में नई भूलभुलैया।|Busca comida por los pasillos. Cada partida crea un laberinto nuevo.
No Wall|बिना दीवार|Sin muros
Leave through one side and come back on the opposite side.|एक तरफ़ से निकलें, दूसरी तरफ़ से लौटें।|Sal por un lado y vuelve por el contrario.
Zen|ज़ेन|Zen
No walls, no crashes, no hurry. Finish whenever you like.|न दीवार, न टक्कर, न जल्दी। जब चाहें ख़त्म करें।|Sin muros, sin choques, sin prisa. Termina cuando quieras.
Challenge|चुनौती|Reto
Short missions with a clear goal and a coin prize.|छोटे मिशन, साफ़ लक्ष्य और सिक्कों का इनाम।|Misiones cortas con un objetivo claro y premio en monedas.
Square pixels, straight from the old phone.|पुराने फ़ोन जैसे चौकोर पिक्सेल।|Píxeles cuadrados, como en el viejo teléfono.
Green Cobra|हरा कोबरा|Cobra verde
Diamond back, flared hood, quick tongue.|पीठ पर हीरे, फैला फन, तेज़ जीभ।|Rombos en el lomo, capucha abierta, lengua veloz.
Cartoon Snake|कार्टून साँप|Serpiente animada
Big eyes, rosy cheeks, bouncy belly.|बड़ी आँखें, गुलाबी गाल, उछलता पेट।|Ojos grandes, mejillas rosadas, barriga saltarina.
King Cobra|किंग कोबरा|Cobra real
Cream bands and a hood with eye marks.|क्रीम पट्टियाँ और फन पर आँखों के निशान।|Bandas crema y capucha con marcas de ojos.
Neon Snake|नियॉन साँप|Serpiente neón
A glass tube of light that shifts from pink to cyan.|रोशनी की नली, जो गुलाबी से नीली होती है।|Un tubo de luz que pasa del rosa al cian.
Fire Snake|आग साँप|Serpiente de fuego
Flames roll down its back as it moves.|चलते समय पीठ पर लपटें दौड़ती हैं।|Las llamas recorren su lomo al moverse.
Ice Snake|बर्फ़ साँप|Serpiente de hielo
Frost crystals and icicle spikes.|बर्फ़ के क्रिस्टल और नुकीले काँटे।|Cristales de escarcha y púas de hielo.
Robot Snake|रोबोट साँप|Serpiente robot
Steel plates with running lights.|स्टील की प्लेटें और दौड़ती बत्तियाँ।|Placas de acero con luces en marcha.
Rainbow Snake|इंद्रधनुष साँप|Serpiente arcoíris
Every colour, always moving.|हर रंग, हमेशा चलता हुआ।|Todos los colores, siempre en movimiento.
Electric Snake|बिजली साँप|Serpiente eléctrica
Lightning jumps from scale to scale.|बिजली एक शल्क से दूसरे पर कूदती है।|Los rayos saltan de escama en escama.
Golden Snake|सुनहरा साँप|Serpiente dorada
Polished scales and a small crown.|चमकते शल्क और छोटा ताज।|Escamas pulidas y una pequeña corona.
Galaxy Snake|गैलेक्सी साँप|Serpiente galaxia
Stars drift inside it. The head wears a ring.|अंदर तारे तैरते हैं। सिर पर छल्ला है।|Las estrellas flotan dentro. La cabeza lleva un anillo.
Dragon Snake|ड्रैगन साँप|Serpiente dragón
Horns, whiskers and working wings.|सींग, मूँछें और फड़फड़ाते पंख।|Cuernos, bigotes y alas que baten.
Shadow Snake|छाया साँप|Serpiente sombra
Made of smoke. Only the eyes are solid.|धुएँ से बना। सिर्फ़ आँखें ठोस हैं।|Hecha de humo. Solo los ojos son sólidos.
Diamond Snake|हीरा साँप|Serpiente diamante
Cut gems that catch the light one by one.|तराशे रत्न, जो एक-एक कर चमकते हैं।|Gemas talladas que brillan una a una.
Dark Gaming|डार्क गेमिंग|Juego oscuro
Retro Pixel|रेट्रो पिक्सेल|Píxel retro
Jungle|जंगल|Selva
Desert|रेगिस्तान|Desierto
Ocean|समुद्र|Océano
Neon Cyberpunk|नियॉन साइबरपंक|Ciberpunk neón
Ice World|बर्फ़ की दुनिया|Mundo de hielo
Fire World|आग की दुनिया|Mundo de fuego
Space Galaxy|अंतरिक्ष|Galaxia
Apple|सेब|Manzana
+1 point|+1 अंक|+1 punto
Golden Apple|सुनहरा सेब|Manzana dorada
+5 points|+5 अंक|+5 puntos
Strawberry|स्ट्रॉबेरी|Fresa
+3 points|+3 अंक|+3 puntos
Diamond|हीरा|Diamante
+10 points|+10 अंक|+10 puntos
Mystery Food|रहस्यमय खाना|Comida misteriosa
A random bonus|कोई भी बोनस|Un premio al azar
Speed Food|तेज़ खाना|Comida veloz
Faster for 6 seconds|6 सेकंड तेज़|Más rápido 6 segundos
Slow Food|धीमा खाना|Comida lenta
Slower for 6 seconds|6 सेकंड धीमा|Más lento 6 segundos
Bonus Food|बोनस खाना|Comida extra
+15 coins|+15 सिक्के|+15 monedas
First Food|पहला खाना|Primera comida
Eat your first food|पहली बार खाना खाएँ|Come por primera vez
Score 10|स्कोर 10|10 puntos
Score 10 points in one game|एक गेम में 10 अंक बनाएँ|Consigue 10 puntos en una partida
Score 50|स्कोर 50|50 puntos
Score 50 points in one game|एक गेम में 50 अंक बनाएँ|Consigue 50 puntos en una partida
Score 100|स्कोर 100|100 puntos
Score 100 points in one game|एक गेम में 100 अंक बनाएँ|Consigue 100 puntos en una partida
Reach Level 5|लेवल 5 पर पहुँचें|Nivel 5
Reach level 5 in any mode|किसी भी मोड में लेवल 5|Llega al nivel 5 en cualquier modo
Reach Level 10|लेवल 10 पर पहुँचें|Nivel 10
Reach level 10 in any mode|किसी भी मोड में लेवल 10|Llega al nivel 10 en cualquier modo
Eat 100 Foods|100 बार खाएँ|100 comidas
Eat 100 foods in total|कुल 100 बार खाना खाएँ|Come 100 comidas en total
Play 10 Games|10 गेम खेलें|10 partidas
Finish 10 games|10 गेम पूरे करें|Termina 10 partidas
Unlock 5 Snakes|5 साँप खोलें|5 serpientes
Own 5 different snakes|5 अलग साँप रखें|Consigue 5 serpientes distintas
Complete 10 Challenges|10 चुनौतियाँ पूरी करें|10 retos
Win 10 challenge missions|10 चुनौती मिशन जीतें|Gana 10 retos
Long One|लंबा साँप|Larga
Grow to 25 squares|25 खाने जितना लंबा बनें|Crece hasta 25 casillas
Very Long One|बहुत लंबा साँप|Muy larga
Grow to 50 squares|50 खाने जितना लंबा बनें|Crece hasta 50 casillas
Gem Collector|रत्न संग्राहक|Coleccionista de gemas
Eat 10 diamonds|10 हीरे खाएँ|Come 10 diamantes
Long Haul|लंबा सफ़र|Largo viaje
Travel 5,000 squares|5,000 खाने चलें|Recorre 5000 casillas
Saver|बचत|Ahorradora
Earn 1,000 coins in total|कुल 1,000 सिक्के कमाएँ|Gana 1000 monedas en total
Seven in a Row|लगातार सात|Siete seguidos
Collect the daily gift 7 days running|लगातार 7 दिन तोहफ़ा लें|Recoge el regalo diario 7 días seguidos
Warm-up|वॉर्म-अप|Calentamiento
Against the clock|घड़ी के ख़िलाफ़|Contra el reloj
Berry picker|बेरी चुनो|Recolectora de fresas
Through the wall|दीवार के पार|A través del muro
Pillars|खंभे|Pilares
Stay alive|टिके रहो|Sigue viva
Growing up|बड़े हो रहे हैं|Creciendo
Around the hole|गड्ढे के चारों ओर|Alrededor del hueco
Lost and hungry|भूखा और भटका|Perdida y hambrienta
Gold rush|सोने की दौड़|Fiebre del oro
Fences|बाड़|Vallas
Full throttle|पूरी रफ़्तार|A toda marcha
Slow|धीमी|Lenta
Normal|सामान्य|Normal
Fast|तेज़|Rápida
Extreme|बहुत तेज़|Extrema
Easy|आसान|Fácil
Hard|कठिन|Difícil
Small|छोटा|Pequeño
Medium|मध्यम|Mediano
Large|बड़ा|Grande
Custom|अपना|Propio
Rectangle|आयत|Rectángulo
Rounded|गोल कोने|Redondeado
Cross|क्रॉस|Cruz
Ring|छल्ला|Anillo
Hourglass|रेतघड़ी|Reloj de arena
Auto|अपने आप|Automático
On|चालू|Sí
Off|बंद|No
Dark|डार्क|Oscuro
Light|लाइट|Claro
All modes|सभी मोड|Todos
Leaderboard|लीडरबोर्ड|Clasificación
Turn early. The snake moves on its own, so plan one square ahead.|जल्दी मुड़ें। साँप ख़ुद चलता है, इसलिए एक खाना आगे सोचें।|Gira pronto. La serpiente no para, así que piensa una casilla por delante.
Follow the edge when you are long. It keeps the middle open.|लंबे होने पर किनारे चलें, बीच ख़ाली रहेगा।|Si eres larga, sigue el borde y deja libre el centro.
Diamonds vanish quickly. Leave one if the way back is blocked.|हीरे जल्दी ग़ायब होते हैं। लौटने का रास्ता बंद हो तो छोड़ दें।|Los diamantes desaparecen rápido. Déjalos si no hay salida.
Mystery Food can shorten you, which is a gift when space is tight.|रहस्यमय खाना आपको छोटा कर सकता है, जो कम जगह में फ़ायदेमंद है।|La comida misteriosa puede acortarte: un regalo si falta espacio.
Slow Food is worth saving for a crowded board.|धीमा खाना भरे बोर्ड के लिए बचाएँ।|Guarda la comida lenta para un tablero lleno.
You can queue two quick turns to spin around in a tight space.|तंग जगह में घूमने के लिए दो मोड़ जल्दी-जल्दी दबाएँ।|Puedes pulsar dos giros seguidos para dar la vuelta en poco espacio.
Turn off Wall collision in Settings for a gentler game.|आसान गेम के लिए सेटिंग में दीवार से टक्कर बंद करें।|Apaga Choque con muros en Ajustes para una partida más suave.
The last square of your tail moves away as you arrive, so you can chase it.|पूँछ का आख़िरी खाना आपके पहुँचते ही हट जाता है, इसलिए उसके पीछे जा सकते हैं।|La punta de tu cola se aparta al llegar, así que puedes seguirla.
Arrow keys / W A S D|तीर वाले बटन / W A S D|Flechas / W A S D
Turn the snake|साँप को मोड़ें|Girar la serpiente
Space|स्पेस|Espacio
Pause or resume|रोकें या फिर शुरू करें|Pausar o reanudar
Pause menu|पॉज़ मेनू|Menú de pausa
Swipe|स्वाइप|Deslizar
Turn on a touch screen|टच स्क्रीन पर मुड़ें|Girar en pantalla táctil
Highest score|सबसे ज़्यादा स्कोर|Puntuación máxima
Distance travelled|तय की गई दूरी|Distancia recorrida
Coins earned|कमाए गए सिक्के|Monedas ganadas
Challenges won|जीती गई चुनौतियाँ|Retos ganados
You hit a wall.|आप दीवार से टकरा गए।|Chocaste con un muro.
You ran into your own tail.|आप अपनी ही पूँछ से टकरा गए।|Chocaste con tu propia cola.
Time's up.|समय ख़त्म।|Se acabó el tiempo.
Run finished.|गेम पूरा हुआ।|Partida terminada.
Goal reached.|लक्ष्य पूरा हुआ।|Objetivo cumplido.
You filled the whole board!|आपने पूरा बोर्ड भर दिया!|¡Llenaste todo el tablero!
Swipe the board or tap the buttons to turn.|मुड़ने के लिए स्वाइप करें या बटन दबाएँ।|Desliza o toca los botones para girar.
Press the arrow keys or W A S D to turn.|मुड़ने के लिए तीर वाले बटन या W A S D दबाएँ।|Pulsa las flechas o W A S D para girar.
Now eat two apples. Each one makes you longer.|अब दो सेब खाएँ। हर सेब आपको लंबा करता है।|Ahora come dos manzanas. Cada una te alarga.
Stay off the walls and your own tail. You have got it!|दीवार और अपनी पूँछ से बचें। आप सीख गए!|Evita los muros y tu cola. ¡Ya lo tienes!`;

  const table = {};
  for (const line of lines.trim().split('\n')) {
    const [en, hi, es] = line.split('|');
    table[en] = { hi, es };
  }

  function translate(text, values = {}) {
    const language = Settings.get('language');
    const found = (table[text] && table[text][language]) || text;
    return found.replace(/\{(\w+)\}/g, (whole, name) => (name in values ? values[name] : whole));
  }
  return { translate, table };
})();
const t = I18n.translate;
