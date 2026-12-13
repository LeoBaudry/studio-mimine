/**
 * Easter egg : un mot pour les curieux qui ouvrent les outils de développement. Tête de
 * Mimine en ASCII (générée depuis le logo, CatFace.astro) et « miaou miaou miaou »,
 * affichés une seule fois.
 */
const FACE = String.raw`
   -+++:   ..                    ..   :+++-
   %@@@*   +@%*=              =*%@+   #@@@%
   =@@@@-  #@@@@#            #@@@@#  =@@@@=
    =%@@@%#@@@@%-            -%@@@@#%@@@%=
     .-+*###*+-.              .-+*###*+-.
                  .:--==--:.
 .............  +%@@@@@@@@@@#-  .............
 +****%@#****-  *###%@@@@%###+  =****#@%****+
 .::--@@+==++-      *@#@@=      =++==*@%-::..
 +**++*@@+==+=.    :@@:*@#     .====+@@+++**+
 ..:--+@@#**++:   -@@-  *@#:   =+***#@@=-:..
 *#**++-=%@%+===*#%+.    -#@#+===+@@#==+**##*
          :=++++=:         .-+++++-.
`;

export function greetConsole() {
  const style = 'color:#d4f24a;font-family:monospace;line-height:1.1';
  // eslint-disable-next-line no-console
  console.log(`%c${FACE}\nmiaou miaou miaou\n`, style);
}
