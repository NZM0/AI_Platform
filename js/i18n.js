import ja from "../lang/ja.js";
import en from "../lang/en.js";

const LANG = {
    ja,
    en
};

let currentLanguage = "en";

export function setLanguage(lang){

    currentLanguage = lang;

    localStorage.setItem("language",lang);

    // updateLanguageButton();
    updateLanguageButtons();

    translate();
}

export function getLanguage(){
    return currentLanguage;
}

export function initLanguage(){

    currentLanguage =
        localStorage.getItem("language") || "en";

    // updateLanguageButton();
    updateLanguageButtons();

    translate();

}

function updateLanguageButton(){

    const button =
        document.getElementById("language-button");

    if(!button) return;

    button.textContent =
        currentLanguage === "en"
            ? "🌐 EN"
            : "🌐 JA";

}

function updateLanguageButtons(){

    document
    .querySelectorAll(".language-option")
    .forEach(button=>{
        button.classList.toggle(
            "active",
            button.dataset.lang===currentLanguage

        );
    });
}

function getValue(obj,path){

    return path
        .split(".")
        .reduce((o,key)=>o?.[key],obj);
}

export function t(key) {
    return getValue(LANG[currentLanguage], key) ?? key;
}

function translate(){

    document
    .querySelectorAll("[data-i18n]")
    .forEach(el=>{
        const key = el.dataset.i18n;
        const text =
            getValue(LANG[currentLanguage],key);

        if(text!==undefined){
            el.innerHTML = text;
        }
    });
}
