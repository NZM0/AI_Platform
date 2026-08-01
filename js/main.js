import { initLanguage,setLanguage } from "./i18n.js";
import { renderCards } from "../script.js";


initLanguage();
renderCards();

// document
// .getElementById("language-button")
// .addEventListener("click",()=>{
// 
//     setLanguage(
// 
//         localStorage.getItem("language")==="en"
// 
//         ? "ja"
// 
//         : "en"
// 
//     );
// 
// });

document
.querySelectorAll(".language-option")
.forEach(button=>{

    button.addEventListener("click",()=>{

        setLanguage(button.dataset.lang);
        renderCards();

    });

});
