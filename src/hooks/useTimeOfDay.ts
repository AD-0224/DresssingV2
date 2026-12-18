import { useEffect, useState }
from 'react';

// Synthaxe en TS:
// function nomFonction(parametre: Type = valeurParDefaut): TypeDeRetour {
//   // instructions
//   return resultat;
// }

// (Ou si tu préfères avec un if, il faut le mettre avant le return
//  : if (hour >= 19 || hour < 7) { return true; } return false;)

function checkIsNightByHour(date: Date=new Date()): boolean{

    const hour = date.getHours();
    return(hour >= 19 || hour < 7);
} 

// un hook personnalisé
// export = rendre accessible ailleurs | function = déclarer une fonction | useTimeOfDay = nom de la fonction | () = paramètres |
//  isDay = nom du paramètre | ? = facultatif | : = introduit le type | boolean = vrai ou faux.
export function useTimeOfDay(isDay?: boolean) {
    const [isNightByHour, setIsNightByHour] = useState<boolean>(checkIsNightByHour());
    const [manualNight, setManualNight] = useState<boolean | null>(null); //si on a clické ou pas null = mode jour de base 
    useEffect(function () {
        const timer = window.setInterval(function () {
            setIsNightByHour(checkIsNightByHour());
        }, 60000); //1minute

        return function () {
            window.clearInterval(timer);
        };
    }, []);

    let isNight = isNightByHour;

    if (isDay !== undefined) {
        isNight = !isDay;
    }
    //user passe en priorité et ecrase l'état actuel 
    if (manualNight !== null){
        isNight = manualNight;
    }

    useEffect(function () {
        document.documentElement.classList.toggle('dark', isNight);
    }, [isNight]);

    function toggleTheme(){
        setManualNight(!isNight);
    }
    return { isNight, toggleTheme };
}



