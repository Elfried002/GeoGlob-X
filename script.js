// Variables globales
let allCountries = [];
let currentFilteredCountries = [];
let isCountriesLoaded = false;

// Charger tous les pays au démarrage
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Démarrage de l\'application...');
    await loadAllCountries();
    setupEventListeners();
    initializeCustomDropdown();
});

// Configuration des écouteurs d'événements
function setupEventListeners() {
    console.log('Configuration des événements...');
    
    // Recherche en temps réel
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', filterCountries);
    }
    
    // Filtre par continent
    const continentFilter = document.getElementById('continentFilter');
    if (continentFilter) {
        continentFilter.addEventListener('change', filterCountries);
    }
    
    // Bouton d'affichage
    const btn = document.getElementById('btn');
    if (btn) {
        btn.addEventListener('click', async () => {
            const selectedCountry = document.getElementById('selectedCountry').textContent;
            
            if (!selectedCountry || selectedCountry === '-- Sélectionnez un pays --') {
                alert("Veuillez sélectionner un pays !");
                return;
            }
            
            await fetchCountryInfo(selectedCountry);
        });
    }
}

// Initialiser le menu déroulant personnalisé
function initializeCustomDropdown() {
    const dropdown = document.querySelector('.custom-dropdown');
    const selected = document.getElementById('selectedCountry');
    const optionsContainer = document.getElementById('optionsContainer');
    const searchBox = document.getElementById('dropdownSearch');

    if (!dropdown || !selected || !optionsContainer || !searchBox) {
        console.error('Éléments du dropdown non trouvés');
        return;
    }

    // Ouvrir/fermer le dropdown
    selected.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
        if (dropdown.classList.contains('active')) {
            searchBox.focus();
            if (isCountriesLoaded) {
                updateDropdownOptions(currentFilteredCountries);
            } else {
                updateDropdownOptions([]); // Afficher message de chargement
            }
        }
    });

    // Recherche dans le dropdown
    searchBox.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        if (!isCountriesLoaded) return;
        
        const filtered = currentFilteredCountries.filter(country => 
            country.name.common.toLowerCase().includes(searchTerm)
        );
        updateDropdownOptions(filtered);
    });

    // Fermer le dropdown en cliquant ailleurs
    document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target)) {
            dropdown.classList.remove('active');
            searchBox.value = '';
            if (isCountriesLoaded) {
                updateDropdownOptions(currentFilteredCountries);
            }
        }
    });

    // Empêcher la fermeture quand on clique dans le dropdown
    optionsContainer.addEventListener('click', (e) => {
        e.stopPropagation();
    });
}

// Mettre à jour les options du dropdown
function updateDropdownOptions(countries) {
    const optionsContainer = document.getElementById('optionsContainer');
    if (!optionsContainer) return;

    optionsContainer.innerHTML = '';

    if (!isCountriesLoaded) {
        optionsContainer.innerHTML = '<div class="dropdown-option no-results">🔄 Chargement des pays...</div>';
        return;
    }

    if (countries.length === 0) {
        optionsContainer.innerHTML = '<div class="dropdown-option no-results">❌ Aucun pays trouvé</div>';
        return;
    }

    countries.forEach(country => {
        const option = document.createElement('div');
        option.className = 'dropdown-option';
        option.innerHTML = `
            <span class="country-name">${country.name.common}</span>
            <span class="country-flag">${getFlagEmoji(country.cca2)}</span>
        `;
        
        option.addEventListener('click', () => {
            document.getElementById('selectedCountry').textContent = country.name.common;
            document.querySelector('.custom-dropdown').classList.remove('active');
            document.getElementById('dropdownSearch').value = '';
            fetchCountryInfo(country.name.common);
        });
        
        optionsContainer.appendChild(option);
    });

    // Ajuster la hauteur du container
    const maxHeight = 300;
    const optionHeight = 40;
    const calculatedHeight = Math.min(countries.length * optionHeight, maxHeight);
    optionsContainer.style.maxHeight = `${calculatedHeight}px`;
}

// Fonction pour charger tous les pays
async function loadAllCountries() {
    try {
        console.log('Tentative de chargement depuis l\'API...');
        
        // Essayer l'API d'abord
        const apiUrl = 'https://restcountries.com/v3.1/all?fields=name,cca2,flags,continents,region,subregion,population,capital,languages,currencies,timezones';
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status}`);
        }

        const countries = await response.json();
        console.log(`API réussie: ${countries.length} pays chargés`);
        
        // Traiter les pays
        allCountries = countries.map(country => {
            return {
                name: country.name || { common: 'Inconnu', official: 'Inconnu' },
                cca2: country.cca2 || 'XX',
                flags: country.flags || { png: '' },
                continents: country.continents || ['Non spécifié'],
                region: country.region || 'Non spécifié',
                subregion: country.subregion || '',
                population: country.population || 0,
                capital: country.capital || ['Non spécifiée'],
                languages: country.languages || {},
                currencies: country.currencies || {},
                timezones: country.timezones || ['Non spécifié'],
                continent: country.continents?.[0] || 'Non spécifié'
            };
        }).sort((a, b) => a.name.common.localeCompare(b.name.common));
        
        currentFilteredCountries = [...allCountries];
        isCountriesLoaded = true;
        updateResultsCount(allCountries.length);
        
        console.log(`${allCountries.length} pays traités avec succès`);
        
        // Mettre à jour le dropdown avec les pays chargés
        updateDropdownOptions(currentFilteredCountries);
        
        // Mettre à jour le message
        updateResultMessage(`${allCountries.length} pays chargés avec succès !`, 'success');
        
    } catch (error) {
        console.error('Erreur API:', error);
        // Utiliser une liste complète de tous les pays avec données Wikipedia
        await loadCompleteCountries();
    }
}

// Liste complète de tous les pays avec données mises à jour
async function loadCompleteCountries() {
    console.log('Chargement de la liste complète des pays...');
    
    const completeCountries = [
        // Afrique (54 pays)
        { name: { common: "Afrique du Sud", official: "République d'Afrique du Sud" }, cca2: "ZA", continents: ["Afrique"], region: "Afrique", subregion: "Afrique australe", population: 59308690, capital: ["Pretoria", "Bloemfontein", "Le Cap"], languages: { afr: "Afrikaans", eng: "Anglais", nbl: "Ndebele", nso: "Sotho du Nord", sot: "Sotho", ssw: "Swati", tsn: "Tswana", ven: "Venda", xho: "Xhosa", zul: "Zoulou" }, currencies: { ZAR: { name: "Rand sud-africain", symbol: "R" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/za.png" } },
        { name: { common: "Algérie", official: "République algérienne démocratique et populaire" }, cca2: "DZ", continents: ["Afrique"], region: "Afrique", subregion: "Afrique du Nord", population: 44700000, capital: ["Alger"], languages: { ara: "Arabe" }, currencies: { DZD: { name: "Dinar algérien", symbol: "د.ج" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/dz.png" } },
        { name: { common: "Angola", official: "République d'Angola" }, cca2: "AO", continents: ["Afrique"], region: "Afrique", subregion: "Afrique centrale", population: 32866268, capital: ["Luanda"], languages: { por: "Portugais" }, currencies: { AOA: { name: "Kwanza angolais", symbol: "Kz" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/ao.png" } },
        { name: { common: "Bénin", official: "République du Bénin" }, cca2: "BJ", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 12123198, capital: ["Porto-Novo"], languages: { fra: "Français" }, currencies: { XOF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/bj.png" } },
        { name: { common: "Botswana", official: "République du Botswana" }, cca2: "BW", continents: ["Afrique"], region: "Afrique", subregion: "Afrique australe", population: 2351625, capital: ["Gaborone"], languages: { eng: "Anglais", tsn: "Tswana" }, currencies: { BWP: { name: "Pula botswanais", symbol: "P" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/bw.png" } },
        { name: { common: "Burkina Faso", official: "République du Burkina Faso" }, cca2: "BF", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 20903278, capital: ["Ouagadougou"], languages: { fra: "Français" }, currencies: { XOF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/bf.png" } },
        { name: { common: "Burundi", official: "République du Burundi" }, cca2: "BI", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 11890781, capital: ["Gitega"], languages: { fra: "Français", run: "Kirundi" }, currencies: { BIF: { name: "Franc burundais", symbol: "Fr" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/bi.png" } },
        { name: { common: "Cabo Verde", official: "République du Cap-Vert" }, cca2: "CV", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 555988, capital: ["Praia"], languages: { por: "Portugais" }, currencies: { CVE: { name: "Escudo cap-verdien", symbol: "Esc" } }, timezones: ["UTC-01:00"], flags: { png: "https://flagcdn.com/w320/cv.png" } },
        { name: { common: "Cameroun", official: "République du Cameroun" }, cca2: "CM", continents: ["Afrique"], region: "Afrique", subregion: "Afrique centrale", population: 26545864, capital: ["Yaoundé"], languages: { eng: "Anglais", fra: "Français" }, currencies: { XAF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/cm.png" } },
        { name: { common: "Comores", official: "Union des Comores" }, cca2: "KM", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 869595, capital: ["Moroni"], languages: { ara: "Arabe", fra: "Français", zdj: "Comorien" }, currencies: { KMF: { name: "Franc comorien", symbol: "Fr" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/km.png" } },
        { name: { common: "Congo", official: "République du Congo" }, cca2: "CG", continents: ["Afrique"], region: "Afrique", subregion: "Afrique centrale", population: 5657000, capital: ["Brazzaville"], languages: { fra: "Français", kon: "Kikongo", lin: "Lingala" }, currencies: { XAF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/cg.png" } },
        { name: { common: "Côte d'Ivoire", official: "République de Côte d'Ivoire" }, cca2: "CI", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 26378275, capital: ["Yamoussoukro"], languages: { fra: "Français" }, currencies: { XOF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/ci.png" } },
        { name: { common: "Djibouti", official: "République de Djibouti" }, cca2: "DJ", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 988002, capital: ["Djibouti"], languages: { ara: "Arabe", fra: "Français" }, currencies: { DJF: { name: "Franc djiboutien", symbol: "Fr" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/dj.png" } },
        { name: { common: "Égypte", official: "République arabe d'Égypte" }, cca2: "EG", continents: ["Afrique"], region: "Afrique", subregion: "Afrique du Nord", population: 102334403, capital: ["Le Caire"], languages: { ara: "Arabe" }, currencies: { EGP: { name: "Livre égyptienne", symbol: "£" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/eg.png" } },
        { name: { common: "Érythrée", official: "État d'Érythrée" }, cca2: "ER", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 5352000, capital: ["Asmara"], languages: { ara: "Arabe", eng: "Anglais", tir: "Tigrigna" }, currencies: { ERN: { name: "Nakfa érythréen", symbol: "Nfk" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/er.png" } },
        { name: { common: "Eswatini", official: "Royaume d'Eswatini" }, cca2: "SZ", continents: ["Afrique"], region: "Afrique", subregion: "Afrique australe", population: 1160164, capital: ["Lobamba", "Mbabane"], languages: { eng: "Anglais", ssw: "Swati" }, currencies: { SZL: { name: "Lilangeni", symbol: "L" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/sz.png" } },
        { name: { common: "Éthiopie", official: "République démocratique fédérale d'Éthiopie" }, cca2: "ET", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 114963583, capital: ["Addis-Abeba"], languages: { amh: "Amharique" }, currencies: { ETB: { name: "Birr éthiopien", symbol: "Br" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/et.png" } },
        { name: { common: "Gabon", official: "République gabonaise" }, cca2: "GA", continents: ["Afrique"], region: "Afrique", subregion: "Afrique centrale", population: 2225728, capital: ["Libreville"], languages: { fra: "Français" }, currencies: { XAF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/ga.png" } },
        { name: { common: "Gambie", official: "République de Gambie" }, cca2: "GM", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 2416664, capital: ["Banjul"], languages: { eng: "Anglais" }, currencies: { GMD: { name: "Dalasi gambien", symbol: "D" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/gm.png" } },
        { name: { common: "Ghana", official: "République du Ghana" }, cca2: "GH", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 31072945, capital: ["Accra"], languages: { eng: "Anglais" }, currencies: { GHS: { name: "Cedi ghanéen", symbol: "₵" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/gh.png" } },
        { name: { common: "Guinée", official: "République de Guinée" }, cca2: "GN", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 13132792, capital: ["Conakry"], languages: { fra: "Français" }, currencies: { GNF: { name: "Franc guinéen", symbol: "Fr" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/gn.png" } },
        { name: { common: "Guinée-Bissau", official: "République de Guinée-Bissau" }, cca2: "GW", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 1967998, capital: ["Bissau"], languages: { por: "Portugais" }, currencies: { XOF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/gw.png" } },
        { name: { common: "Guinée équatoriale", official: "République de Guinée équatoriale" }, cca2: "GQ", continents: ["Afrique"], region: "Afrique", subregion: "Afrique centrale", population: 1402985, capital: ["Malabo"], languages: { fra: "Français", por: "Portugais", spa: "Espagnol" }, currencies: { XAF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/gq.png" } },
        { name: { common: "Kenya", official: "République du Kenya" }, cca2: "KE", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 53771300, capital: ["Nairobi"], languages: { eng: "Anglais", swa: "Swahili" }, currencies: { KES: { name: "Shilling kényan", symbol: "Sh" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/ke.png" } },
        { name: { common: "Lesotho", official: "Royaume du Lesotho" }, cca2: "LS", continents: ["Afrique"], region: "Afrique", subregion: "Afrique australe", population: 2142252, capital: ["Maseru"], languages: { eng: "Anglais", sot: "Sotho" }, currencies: { LSL: { name: "Loti lesothan", symbol: "L" }, ZAR: { name: "Rand sud-africain", symbol: "R" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/ls.png" } },
        { name: { common: "Liberia", official: "République du Liberia" }, cca2: "LR", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 5057677, capital: ["Monrovia"], languages: { eng: "Anglais" }, currencies: { LRD: { name: "Dollar libérien", symbol: "$" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/lr.png" } },
        { name: { common: "Libye", official: "État de Libye" }, cca2: "LY", continents: ["Afrique"], region: "Afrique", subregion: "Afrique du Nord", population: 6871287, capital: ["Tripoli"], languages: { ara: "Arabe" }, currencies: { LYD: { name: "Dinar libyen", symbol: "ل.د" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/ly.png" } },
        { name: { common: "Madagascar", official: "République de Madagascar" }, cca2: "MG", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 27691019, capital: ["Antananarivo"], languages: { fra: "Français", mlg: "Malgache" }, currencies: { MGA: { name: "Ariary malgache", symbol: "Ar" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/mg.png" } },
        { name: { common: "Malawi", official: "République du Malawi" }, cca2: "MW", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 19129955, capital: ["Lilongwe"], languages: { eng: "Anglais", nya: "Chichewa" }, currencies: { MWK: { name: "Kwacha malawite", symbol: "MK" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/mw.png" } },
        { name: { common: "Mali", official: "République du Mali" }, cca2: "ML", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 20250834, capital: ["Bamako"], languages: { fra: "Français" }, currencies: { XOF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/ml.png" } },
        { name: { common: "Maroc", official: "Royaume du Maroc" }, cca2: "MA", continents: ["Afrique"], region: "Afrique", subregion: "Afrique du Nord", population: 36910558, capital: ["Rabat"], languages: { ara: "Arabe", ber: "Berbère" }, currencies: { MAD: { name: "Dirham marocain", symbol: "د.م." } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/ma.png" } },
        { name: { common: "Maurice", official: "République de Maurice" }, cca2: "MU", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 1265740, capital: ["Port Louis"], languages: { eng: "Anglais", fra: "Français" }, currencies: { MUR: { name: "Roupie mauricienne", symbol: "₨" } }, timezones: ["UTC+04:00"], flags: { png: "https://flagcdn.com/w320/mu.png" } },
        { name: { common: "Mauritanie", official: "République islamique de Mauritanie" }, cca2: "MR", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 4649660, capital: ["Nouakchott"], languages: { ara: "Arabe" }, currencies: { MRU: { name: "Ouguiya mauritanien", symbol: "UM" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/mr.png" } },
        { name: { common: "Mozambique", official: "République du Mozambique" }, cca2: "MZ", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 31255435, capital: ["Maputo"], languages: { por: "Portugais" }, currencies: { MZN: { name: "Metical mozambicain", symbol: "MT" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/mz.png" } },
        { name: { common: "Namibie", official: "République de Namibie" }, cca2: "NA", continents: ["Afrique"], region: "Afrique", subregion: "Afrique australe", population: 2540916, capital: ["Windhoek"], languages: { afr: "Afrikaans", deu: "Allemand", eng: "Anglais", her: "Herero" }, currencies: { NAD: { name: "Dollar namibien", symbol: "$" }, ZAR: { name: "Rand sud-africain", symbol: "R" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/na.png" } },
        { name: { common: "Niger", official: "République du Niger" }, cca2: "NE", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 24206636, capital: ["Niamey"], languages: { fra: "Français" }, currencies: { XOF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/ne.png" } },
        { name: { common: "Nigeria", official: "République fédérale du Nigeria" }, cca2: "NG", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 206139587, capital: ["Abuja"], languages: { eng: "Anglais" }, currencies: { NGN: { name: "Naira nigérian", symbol: "₦" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/ng.png" } },
        { name: { common: "Ouganda", official: "République de l'Ouganda" }, cca2: "UG", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 45741000, capital: ["Kampala"], languages: { eng: "Anglais", swa: "Swahili" }, currencies: { UGX: { name: "Shilling ougandais", symbol: "Sh" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/ug.png" } },
        { name: { common: "Rwanda", official: "République du Rwanda" }, cca2: "RW", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 12952209, capital: ["Kigali"], languages: { eng: "Anglais", fra: "Français", kin: "Kinyarwanda" }, currencies: { RWF: { name: "Franc rwandais", symbol: "Fr" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/rw.png" } },
        { name: { common: "Sao Tomé-et-Principe", official: "République démocratique de Sao Tomé-et-Principe" }, cca2: "ST", continents: ["Afrique"], region: "Afrique", subregion: "Afrique centrale", population: 219161, capital: ["São Tomé"], languages: { por: "Portugais" }, currencies: { STN: { name: "Dobra", symbol: "Db" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/st.png" } },
        { name: { common: "Sénégal", official: "République du Sénégal" }, cca2: "SN", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 16743930, capital: ["Dakar"], languages: { fra: "Français" }, currencies: { XOF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/sn.png" } },
        { name: { common: "Seychelles", official: "République des Seychelles" }, cca2: "SC", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 98462, capital: ["Victoria"], languages: { crs: "Créole seychellois", eng: "Anglais", fra: "Français" }, currencies: { SCR: { name: "Roupie seychelloise", symbol: "₨" } }, timezones: ["UTC+04:00"], flags: { png: "https://flagcdn.com/w320/sc.png" } },
        { name: { common: "Sierra Leone", official: "République de Sierra Leone" }, cca2: "SL", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 7976985, capital: ["Freetown"], languages: { eng: "Anglais" }, currencies: { SLL: { name: "Leone sierra-léonais", symbol: "Le" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/sl.png" } },
        { name: { common: "Somalie", official: "République fédérale de Somalie" }, cca2: "SO", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 15893219, capital: ["Mogadiscio"], languages: { ara: "Arabe", som: "Somali" }, currencies: { SOS: { name: "Shilling somalien", symbol: "Sh" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/so.png" } },
        { name: { common: "Soudan", official: "République du Soudan" }, cca2: "SD", continents: ["Afrique"], region: "Afrique", subregion: "Afrique du Nord", population: 43849269, capital: ["Khartoum"], languages: { ara: "Arabe", eng: "Anglais" }, currencies: { SDG: { name: "Livre soudanaise", symbol: "£" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/sd.png" } },
        { name: { common: "Soudan du Sud", official: "République du Soudan du Sud" }, cca2: "SS", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 11193729, capital: ["Djouba"], languages: { eng: "Anglais" }, currencies: { SSP: { name: "Livre sud-soudanaise", symbol: "£" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/ss.png" } },
        { name: { common: "Tanzanie", official: "République unie de Tanzanie" }, cca2: "TZ", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 59734213, capital: ["Dodoma"], languages: { eng: "Anglais", swa: "Swahili" }, currencies: { TZS: { name: "Shilling tanzanien", symbol: "Sh" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/tz.png" } },
        { name: { common: "Tchad", official: "République du Tchad" }, cca2: "TD", continents: ["Afrique"], region: "Afrique", subregion: "Afrique centrale", population: 16425859, capital: ["N'Djaména"], languages: { ara: "Arabe", fra: "Français" }, currencies: { XAF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/td.png" } },
        { name: { common: "Togo", official: "République togolaise" }, cca2: "TG", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Ouest", population: 8278737, capital: ["Lomé"], languages: { fra: "Français" }, currencies: { XOF: { name: "Franc CFA", symbol: "Fr" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/tg.png" } },
        { name: { common: "Tunisie", official: "République tunisienne" }, cca2: "TN", continents: ["Afrique"], region: "Afrique", subregion: "Afrique du Nord", population: 11818618, capital: ["Tunis"], languages: { ara: "Arabe" }, currencies: { TND: { name: "Dinar tunisien", symbol: "د.ت" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/tn.png" } },
        { name: { common: "Zambie", official: "République de Zambie" }, cca2: "ZM", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 18383956, capital: ["Lusaka"], languages: { eng: "Anglais" }, currencies: { ZMW: { name: "Kwacha zambien", symbol: "ZK" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/zm.png" } },
        { name: { common: "Zimbabwe", official: "République du Zimbabwe" }, cca2: "ZW", continents: ["Afrique"], region: "Afrique", subregion: "Afrique de l'Est", population: 14862927, capital: ["Harare"], languages: { bwg: "Chishona", eng: "Anglais", kck: "Kalanga" }, currencies: { BWP: { name: "Pula botswanais", symbol: "P" }, CNY: { name: "Yuan chinois", symbol: "¥" }, EUR: { name: "Euro", symbol: "€" }, GBP: { name: "Livre sterling", symbol: "£" }, INR: { name: "Roupie indienne", symbol: "₹" }, JPY: { name: "Yen japonais", symbol: "¥" }, USD: { name: "Dollar américain", symbol: "$" }, ZAR: { name: "Rand sud-africain", symbol: "Rs" }, ZWB: { name: "Dollar zimbabwéen", symbol: "$" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/zw.png" } },

        // Asie (48 pays)
        { name: { common: "Afghanistan", official: "Émirat islamique d'Afghanistan" }, cca2: "AF", continents: ["Asie"], region: "Asie", subregion: "Asie centrale", population: 40218234, capital: ["Kaboul"], languages: { prs: "Dari", pus: "Pachto", tuk: "Turkmène" }, currencies: { AFN: { name: "Afghani", symbol: "؋" } }, timezones: ["UTC+04:30"], flags: { png: "https://flagcdn.com/w320/af.png" } },
        { name: { common: "Arabie saoudite", official: "Royaume d'Arabie saoudite" }, cca2: "SA", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 34813867, capital: ["Riyad"], languages: { ara: "Arabe" }, currencies: { SAR: { name: "Riyal saoudien", symbol: "ر.س" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/sa.png" } },
        { name: { common: "Arménie", official: "République d'Arménie" }, cca2: "AM", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 2963234, capital: ["Erevan"], languages: { hye: "Arménien" }, currencies: { AMD: { name: "Dram arménien", symbol: "֏" } }, timezones: ["UTC+04:00"], flags: { png: "https://flagcdn.com/w320/am.png" } },
        { name: { common: "Azerbaïdjan", official: "République d'Azerbaïdjan" }, cca2: "AZ", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 10110116, capital: ["Bakou"], languages: { aze: "Azéri" }, currencies: { AZN: { name: "Manat azerbaïdjanais", symbol: "₼" } }, timezones: ["UTC+04:00"], flags: { png: "https://flagcdn.com/w320/az.png" } },
        { name: { common: "Bahreïn", official: "Royaume de Bahreïn" }, cca2: "BH", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 1701583, capital: ["Manama"], languages: { ara: "Arabe" }, currencies: { BHD: { name: "Dinar bahreïni", symbol: ".د.ب" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/bh.png" } },
        { name: { common: "Bangladesh", official: "République populaire du Bangladesh" }, cca2: "BD", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud", population: 164689383, capital: ["Dacca"], languages: { ben: "Bengali" }, currencies: { BDT: { name: "Taka bangladais", symbol: "৳" } }, timezones: ["UTC+06:00"], flags: { png: "https://flagcdn.com/w320/bd.png" } },
        { name: { common: "Bhoutan", official: "Royaume du Bhoutan" }, cca2: "BT", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud", population: 771612, capital: ["Thimphou"], languages: { dzo: "Dzongkha" }, currencies: { BTN: { name: "Ngultrum bhoutanais", symbol: "Nu." }, INR: { name: "Roupie indienne", symbol: "₹" } }, timezones: ["UTC+06:00"], flags: { png: "https://flagcdn.com/w320/bt.png" } },
        { name: { common: "Birmanie", official: "République de l'Union du Myanmar" }, cca2: "MM", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 54409794, capital: ["Naypyidaw"], languages: { mya: "Birman" }, currencies: { MMK: { name: "Kyat birman", symbol: "Ks" } }, timezones: ["UTC+06:30"], flags: { png: "https://flagcdn.com/w320/mm.png" } },
        { name: { common: "Brunei", official: "État de Brunei Darussalam" }, cca2: "BN", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 437483, capital: ["Bandar Seri Begawan"], languages: { msa: "Malais" }, currencies: { BND: { name: "Dollar de Brunei", symbol: "$" }, SGD: { name: "Dollar de Singapour", symbol: "$" } }, timezones: ["UTC+08:00"], flags: { png: "https://flagcdn.com/w320/bn.png" } },
        { name: { common: "Cambodge", official: "Royaume du Cambodge" }, cca2: "KH", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 16718971, capital: ["Phnom Penh"], languages: { khm: "Khmer" }, currencies: { KHR: { name: "Riel cambodgien", symbol: "៛" } }, timezones: ["UTC+07:00"], flags: { png: "https://flagcdn.com/w320/kh.png" } },
        { name: { common: "Chine", official: "République populaire de Chine" }, cca2: "CN", continents: ["Asie"], region: "Asie", subregion: "Asie de l'Est", population: 1402112000, capital: ["Pékin"], languages: { zho: "Chinois" }, currencies: { CNY: { name: "Yuan chinois", symbol: "¥" } }, timezones: ["UTC+08:00"], flags: { png: "https://flagcdn.com/w320/cn.png" } },
        { name: { common: "Corée du Nord", official: "République populaire démocratique de Corée" }, cca2: "KP", continents: ["Asie"], region: "Asie", subregion: "Asie de l'Est", population: 25778815, capital: ["Pyongyang"], languages: { kor: "Coréen" }, currencies: { KPW: { name: "Won nord-coréen", symbol: "₩" } }, timezones: ["UTC+09:00"], flags: { png: "https://flagcdn.com/w320/kp.png" } },
        { name: { common: "Corée du Sud", official: "République de Corée" }, cca2: "KR", continents: ["Asie"], region: "Asie", subregion: "Asie de l'Est", population: 51780579, capital: ["Séoul"], languages: { kor: "Coréen" }, currencies: { KRW: { name: "Won sud-coréen", symbol: "₩" } }, timezones: ["UTC+09:00"], flags: { png: "https://flagcdn.com/w320/kr.png" } },
        { name: { common: "Émirats arabes unis", official: "Émirats arabes unis" }, cca2: "AE", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 9890400, capital: ["Abou Dabi"], languages: { ara: "Arabe" }, currencies: { AED: { name: "Dirham des Émirats arabes unis", symbol: "د.إ" } }, timezones: ["UTC+04:00"], flags: { png: "https://flagcdn.com/w320/ae.png" } },
        { name: { common: "Géorgie", official: "Géorgie" }, cca2: "GE", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 3714000, capital: ["Tbilissi"], languages: { kat: "Géorgien" }, currencies: { GEL: { name: "Lari géorgien", symbol: "₾" } }, timezones: ["UTC+04:00"], flags: { png: "https://flagcdn.com/w320/ge.png" } },
        { name: { common: "Inde", official: "République de l'Inde" }, cca2: "IN", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud", population: 1380004385, capital: ["New Delhi"], languages: { eng: "Anglais", hin: "Hindi" }, currencies: { INR: { name: "Roupie indienne", symbol: "₹" } }, timezones: ["UTC+05:30"], flags: { png: "https://flagcdn.com/w320/in.png" } },
        { name: { common: "Indonésie", official: "République d'Indonésie" }, cca2: "ID", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 273523621, capital: ["Jakarta"], languages: { ind: "Indonésien" }, currencies: { IDR: { name: "Roupie indonésienne", symbol: "Rp" } }, timezones: ["UTC+07:00", "UTC+08:00", "UTC+09:00"], flags: { png: "https://flagcdn.com/w320/id.png" } },
        { name: { common: "Irak", official: "République d'Irak" }, cca2: "IQ", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 40222503, capital: ["Bagdad"], languages: { ara: "Arabe", arc: "Araméen", ckb: "Kurde" }, currencies: { IQD: { name: "Dinar irakien", symbol: "ع.د" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/iq.png" } },
        { name: { common: "Iran", official: "République islamique d'Iran" }, cca2: "IR", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 83992953, capital: ["Téhéran"], languages: { fas: "Persan" }, currencies: { IRR: { name: "Rial iranien", symbol: "﷼" } }, timezones: ["UTC+03:30"], flags: { png: "https://flagcdn.com/w320/ir.png" } },
        { name: { common: "Israël", official: "État d'Israël" }, cca2: "IL", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 9216900, capital: ["Jérusalem"], languages: { ara: "Arabe", heb: "Hébreu" }, currencies: { ILS: { name: "Nouveau shekel israélien", symbol: "₪" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/il.png" } },
        { name: { common: "Japon", official: "Japon" }, cca2: "JP", continents: ["Asie"], region: "Asie", subregion: "Asie de l'Est", population: 125836021, capital: ["Tokyo"], languages: { jpn: "Japonais" }, currencies: { JPY: { name: "Yen japonais", symbol: "¥" } }, timezones: ["UTC+09:00"], flags: { png: "https://flagcdn.com/w320/jp.png" } },
        { name: { common: "Jordanie", official: "Royaume hachémite de Jordanie" }, cca2: "JO", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 10203140, capital: ["Amman"], languages: { ara: "Arabe" }, currencies: { JOD: { name: "Dinar jordanien", symbol: "د.ا" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/jo.png" } },
        { name: { common: "Kazakhstan", official: "République du Kazakhstan" }, cca2: "KZ", continents: ["Asie"], region: "Asie", subregion: "Asie centrale", population: 18754440, capital: ["Noursoultan"], languages: { kaz: "Kazakh", rus: "Russe" }, currencies: { KZT: { name: "Tenge kazakh", symbol: "₸" } }, timezones: ["UTC+05:00", "UTC+06:00"], flags: { png: "https://flagcdn.com/w320/kz.png" } },
        { name: { common: "Kirghizistan", official: "République kirghize" }, cca2: "KG", continents: ["Asie"], region: "Asie", subregion: "Asie centrale", population: 6591600, capital: ["Bichkek"], languages: { kir: "Kirghize", rus: "Russe" }, currencies: { KGS: { name: "Som kirghize", symbol: "с" } }, timezones: ["UTC+06:00"], flags: { png: "https://flagcdn.com/w320/kg.png" } },
        { name: { common: "Koweït", official: "État du Koweït" }, cca2: "KW", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 4270563, capital: ["Koweït"], languages: { ara: "Arabe" }, currencies: { KWD: { name: "Dinar koweïtien", symbol: "د.ك" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/kw.png" } },
        { name: { common: "Laos", official: "République démocratique populaire lao" }, cca2: "LA", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 7275556, capital: ["Vientiane"], languages: { lao: "Lao" }, currencies: { LAK: { name: "Kip laotien", symbol: "₭" } }, timezones: ["UTC+07:00"], flags: { png: "https://flagcdn.com/w320/la.png" } },
        { name: { common: "Liban", official: "République libanaise" }, cca2: "LB", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 6825442, capital: ["Beyrouth"], languages: { ara: "Arabe", fra: "Français" }, currencies: { LBP: { name: "Livre libanaise", symbol: "ل.ل" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/lb.png" } },
        { name: { common: "Malaisie", official: "Malaisie" }, cca2: "MY", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 32365998, capital: ["Kuala Lumpur"], languages: { eng: "Anglais", msa: "Malais" }, currencies: { MYR: { name: "Ringgit malais", symbol: "RM" } }, timezones: ["UTC+08:00"], flags: { png: "https://flagcdn.com/w320/my.png" } },
        { name: { common: "Maldives", official: "République des Maldives" }, cca2: "MV", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud", population: 540542, capital: ["Malé"], languages: { div: "Maldivien" }, currencies: { MVR: { name: "Rufiyaa maldivienne", symbol: ".ރ" } }, timezones: ["UTC+05:00"], flags: { png: "https://flagcdn.com/w320/mv.png" } },
        { name: { common: "Mongolie", official: "Mongolie" }, cca2: "MN", continents: ["Asie"], region: "Asie", subregion: "Asie de l'Est", population: 3278292, capital: ["Oulan-Bator"], languages: { mon: "Mongol" }, currencies: { MNT: { name: "Tugrik mongol", symbol: "₮" } }, timezones: ["UTC+07:00", "UTC+08:00"], flags: { png: "https://flagcdn.com/w320/mn.png" } },
        { name: { common: "Népal", official: "République démocratique fédérale du Népal" }, cca2: "NP", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud", population: 29136808, capital: ["Katmandou"], languages: { nep: "Népalais" }, currencies: { NPR: { name: "Roupie népalaise", symbol: "₨" } }, timezones: ["UTC+05:45"], flags: { png: "https://flagcdn.com/w320/np.png" } },
        { name: { common: "Oman", official: "Sultanat d'Oman" }, cca2: "OM", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 5106622, capital: ["Mascate"], languages: { ara: "Arabe" }, currencies: { OMR: { name: "Rial omanais", symbol: "ر.ع." } }, timezones: ["UTC+04:00"], flags: { png: "https://flagcdn.com/w320/om.png" } },
        { name: { common: "Ouzbékistan", official: "République d'Ouzbékistan" }, cca2: "UZ", continents: ["Asie"], region: "Asie", subregion: "Asie centrale", population: 34232050, capital: ["Tachkent"], languages: { rus: "Russe", uzb: "Ouzbek" }, currencies: { UZS: { name: "Sum ouzbek", symbol: "so'm" } }, timezones: ["UTC+05:00"], flags: { png: "https://flagcdn.com/w320/uz.png" } },
        { name: { common: "Pakistan", official: "République islamique du Pakistan" }, cca2: "PK", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud", population: 220892331, capital: ["Islamabad"], languages: { eng: "Anglais", urd: "Ourdou" }, currencies: { PKR: { name: "Roupie pakistanaise", symbol: "₨" } }, timezones: ["UTC+05:00"], flags: { png: "https://flagcdn.com/w320/pk.png" } },
        { name: { common: "Palestine", official: "État de Palestine" }, cca2: "PS", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 4803269, capital: ["Jérusalem-Est"], languages: { ara: "Arabe" }, currencies: { EGP: { name: "Livre égyptienne", symbol: "E£" }, ILS: { name: "Nouveau shekel israélien", symbol: "₪" }, JOD: { name: "Dinar jordanien", symbol: "JD" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/ps.png" } },
        { name: { common: "Philippines", official: "République des Philippines" }, cca2: "PH", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 109581085, capital: ["Manille"], languages: { eng: "Anglais", fil: "Filipino" }, currencies: { PHP: { name: "Peso philippin", symbol: "₱" } }, timezones: ["UTC+08:00"], flags: { png: "https://flagcdn.com/w320/ph.png" } },
        { name: { common: "Qatar", official: "État du Qatar" }, cca2: "QA", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 2881060, capital: ["Doha"], languages: { ara: "Arabe" }, currencies: { QAR: { name: "Riyal qatari", symbol: "ر.ق" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/qa.png" } },
        { name: { common: "Singapour", official: "République de Singapour" }, cca2: "SG", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 5685807, capital: ["Singapour"], languages: { eng: "Anglais", msa: "Malais", tam: "Tamoul", zho: "Chinois" }, currencies: { SGD: { name: "Dollar de Singapour", symbol: "$" } }, timezones: ["UTC+08:00"], flags: { png: "https://flagcdn.com/w320/sg.png" } },
        { name: { common: "Sri Lanka", official: "République socialiste démocratique de Sri Lanka" }, cca2: "LK", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud", population: 21919000, capital: ["Sri Jayawardenapura Kotte"], languages: { sin: "Cingalais", tam: "Tamoul" }, currencies: { LKR: { name: "Roupie srilankaise", symbol: "Rs  " } }, timezones: ["UTC+05:30"], flags: { png: "https://flagcdn.com/w320/lk.png" } },
        { name: { common: "Syrie", official: "République arabe syrienne" }, cca2: "SY", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 17500657, capital: ["Damas"], languages: { ara: "Arabe" }, currencies: { SYP: { name: "Livre syrienne", symbol: "£" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/sy.png" } },
        { name: { common: "Tadjikistan", official: "République du Tadjikistan" }, cca2: "TJ", continents: ["Asie"], region: "Asie", subregion: "Asie centrale", population: 9537642, capital: ["Douchanbé"], languages: { rus: "Russe", tgk: "Tadjik" }, currencies: { TJS: { name: "Somoni tadjik", symbol: "ЅМ" } }, timezones: ["UTC+05:00"], flags: { png: "https://flagcdn.com/w320/tj.png" } },
        { name: { common: "Thaïlande", official: "Royaume de Thaïlande" }, cca2: "TH", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 69799978, capital: ["Bangkok"], languages: { tha: "Thaï" }, currencies: { THB: { name: "Baht thaïlandais", symbol: "฿" } }, timezones: ["UTC+07:00"], flags: { png: "https://flagcdn.com/w320/th.png" } },
        { name: { common: "Timor oriental", official: "République démocratique du Timor oriental" }, cca2: "TL", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 1318442, capital: ["Dili"], languages: { por: "Portugais", tet: "Tétoum" }, currencies: { USD: { name: "Dollar américain", symbol: "$" } }, timezones: ["UTC+09:00"], flags: { png: "https://flagcdn.com/w320/tl.png" } },
        { name: { common: "Turquie", official: "République de Turquie" }, cca2: "TR", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 84339067, capital: ["Ankara"], languages: { tur: "Turc" }, currencies: { TRY: { name: "Lire turque", symbol: "₺" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/tr.png" } },
        { name: { common: "Turkménistan", official: "Turkménistan" }, cca2: "TM", continents: ["Asie"], region: "Asie", subregion: "Asie centrale", population: 6031187, capital: ["Achgabat"], languages: { rus: "Russe", tuk: "Turkmène" }, currencies: { TMT: { name: "Manat turkmène", symbol: "m" } }, timezones: ["UTC+05:00"], flags: { png: "https://flagcdn.com/w320/tm.png" } },
        { name: { common: "Viêt Nam", official: "République socialiste du Viêt Nam" }, cca2: "VN", continents: ["Asie"], region: "Asie", subregion: "Asie du Sud-Est", population: 97338583, capital: ["Hanoï"], languages: { vie: "Vietnamien" }, currencies: { VND: { name: "Dong vietnamien", symbol: "₫" } }, timezones: ["UTC+07:00"], flags: { png: "https://flagcdn.com/w320/vn.png" } },
        { name: { common: "Yémen", official: "République du Yémen" }, cca2: "YE", continents: ["Asie"], region: "Asie", subregion: "Asie occidentale", population: 29825968, capital: ["Sanaa"], languages: { ara: "Arabe" }, currencies: { YER: { name: "Rial yéménite", symbol: "﷼" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/ye.png" } },

        // Europe (44 pays)
        { name: { common: "Albanie", official: "République d'Albanie" }, cca2: "AL", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 2837743, capital: ["Tirana"], languages: { sqi: "Albanais" }, currencies: { ALL: { name: "Lek albanais", symbol: "L" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/al.png" } },
        { name: { common: "Allemagne", official: "République fédérale d'Allemagne" }, cca2: "DE", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Ouest", population: 83240525, capital: ["Berlin"], languages: { deu: "Allemand" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/de.png" } },
        { name: { common: "Andorre", official: "Principauté d'Andorre" }, cca2: "AD", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 77265, capital: ["Andorre-la-Vieille"], languages: { cat: "Catalan" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/ad.png" } },
        { name: { common: "Autriche", official: "République d'Autriche" }, cca2: "AT", continents: ["Europe"], region: "Europe", subregion: "Europe centrale", population: 8917205, capital: ["Vienne"], languages: { deu: "Allemand" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/at.png" } },
        { name: { common: "Belgique", official: "Royaume de Belgique" }, cca2: "BE", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Ouest", population: 11555997, capital: ["Bruxelles"], languages: { deu: "Allemand", fra: "Français", nld: "Néerlandais" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/be.png" } },
        { name: { common: "Biélorussie", official: "République de Biélorussie" }, cca2: "BY", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Est", population: 9398861, capital: ["Minsk"], languages: { bel: "Biélorusse", rus: "Russe" }, currencies: { BYN: { name: "Rouble biélorusse", symbol: "Br" } }, timezones: ["UTC+03:00"], flags: { png: "https://flagcdn.com/w320/by.png" } },
        { name: { common: "Bosnie-Herzégovine", official: "Bosnie-Herzégovine" }, cca2: "BA", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 3280815, capital: ["Sarajevo"], languages: { bos: "Bosnien", hrv: "Croate", srp: "Serbe" }, currencies: { BAM: { name: "Mark convertible", symbol: "KM" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/ba.png" } },
        { name: { common: "Bulgarie", official: "République de Bulgarie" }, cca2: "BG", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Est", population: 6927288, capital: ["Sofia"], languages: { bul: "Bulgare" }, currencies: { BGN: { name: "Lev bulgare", symbol: "лв" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/bg.png" } },
        { name: { common: "Chypre", official: "République de Chypre" }, cca2: "CY", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 1207361, capital: ["Nicosie"], languages: { ell: "Grec moderne", tur: "Turc" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/cy.png" } },
        { name: { common: "Croatie", official: "République de Croatie" }, cca2: "HR", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 4047200, capital: ["Zagreb"], languages: { hrv: "Croate" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/hr.png" } },
        { name: { common: "Danemark", official: "Royaume du Danemark" }, cca2: "DK", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 5831404, capital: ["Copenhague"], languages: { dan: "Danois" }, currencies: { DKK: { name: "Couronne danoise", symbol: "kr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/dk.png" } },
        { name: { common: "Espagne", official: "Royaume d'Espagne" }, cca2: "ES", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 47351567, capital: ["Madrid"], languages: { spa: "Espagnol" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/es.png" } },
        { name: { common: "Estonie", official: "République d'Estonie" }, cca2: "EE", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 1331057, capital: ["Tallinn"], languages: { est: "Estonien" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/ee.png" } },
        { name: { common: "Finlande", official: "République de Finlande" }, cca2: "FI", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 5530719, capital: ["Helsinki"], languages: { fin: "Finnois", swe: "Suédois" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/fi.png" } },
        { name: { common: "France", official: "République française" }, cca2: "FR", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Ouest", population: 67391582, capital: ["Paris"], languages: { fra: "Français" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/fr.png" } },
        { name: { common: "Grèce", official: "République hellénique" }, cca2: "GR", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 10715549, capital: ["Athènes"], languages: { ell: "Grec moderne" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/gr.png" } },
        { name: { common: "Hongrie", official: "Hongrie" }, cca2: "HU", continents: ["Europe"], region: "Europe", subregion: "Europe centrale", population: 9769526, capital: ["Budapest"], languages: { hun: "Hongrois" }, currencies: { HUF: { name: "Forint hongrois", symbol: "Ft" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/hu.png" } },
        { name: { common: "Irlande", official: "République d'Irlande" }, cca2: "IE", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 4994724, capital: ["Dublin"], languages: { eng: "Anglais", gle: "Irlandais" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/ie.png" } },
        { name: { common: "Islande", official: "Islande" }, cca2: "IS", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 366425, capital: ["Reykjavik"], languages: { isl: "Islandais" }, currencies: { ISK: { name: "Couronne islandaise", symbol: "kr" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/is.png" } },
        { name: { common: "Italie", official: "République italienne" }, cca2: "IT", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 59554023, capital: ["Rome"], languages: { ita: "Italien" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/it.png" } },
        { name: { common: "Kosovo", official: "République du Kosovo" }, cca2: "XK", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 1775378, capital: ["Pristina"], languages: { sqi: "Albanais", srp: "Serbe" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/xk.png" } },
        { name: { common: "Lettonie", official: "République de Lettonie" }, cca2: "LV", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 1901548, capital: ["Riga"], languages: { lav: "Letton" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/lv.png" } },
        { name: { common: "Liechtenstein", official: "Principauté de Liechtenstein" }, cca2: "LI", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Ouest", population: 38137, capital: ["Vaduz"], languages: { deu: "Allemand" }, currencies: { CHF: { name: "Franc suisse", symbol: "Fr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/li.png" } },
        { name: { common: "Lituanie", official: "République de Lituanie" }, cca2: "LT", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 2794700, capital: ["Vilnius"], languages: { lit: "Lituanien" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/lt.png" } },
        { name: { common: "Luxembourg", official: "Grand-Duché de Luxembourg" }, cca2: "LU", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Ouest", population: 632275, capital: ["Luxembourg"], languages: { deu: "Allemand", fra: "Français", ltz: "Luxembourgeois" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/lu.png" } },
        { name: { common: "Malte", official: "République de Malte" }, cca2: "MT", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 525285, capital: ["La Valette"], languages: { eng: "Anglais", mlt: "Maltais" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/mt.png" } },
        { name: { common: "Moldavie", official: "République de Moldavie" }, cca2: "MD", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Est", population: 2617820, capital: ["Chișinău"], languages: { ron: "Roumain" }, currencies: { MDL: { name: "Leu moldave", symbol: "L" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/md.png" } },
        { name: { common: "Monaco", official: "Principauté de Monaco" }, cca2: "MC", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Ouest", population: 39244, capital: ["Monaco"], languages: { fra: "Français" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/mc.png" } },
        { name: { common: "Monténégro", official: "Monténégro" }, cca2: "ME", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 621718, capital: ["Podgorica"], languages: { cnr: "Monténégrin" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/me.png" } },
        { name: { common: "Norvège", official: "Royaume de Norvège" }, cca2: "NO", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 5379475, capital: ["Oslo"], languages: { nno: "Norvégien nynorsk", nob: "Norvégien bokmål", smi: "Same" }, currencies: { NOK: { name: "Couronne norvégienne", symbol: "kr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/no.png" } },
        { name: { common: "Pays-Bas", official: "Pays-Bas" }, cca2: "NL", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Ouest", population: 17441139, capital: ["Amsterdam"], languages: { nld: "Néerlandais" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/nl.png" } },
        { name: { common: "Pologne", official: "République de Pologne" }, cca2: "PL", continents: ["Europe"], region: "Europe", subregion: "Europe centrale", population: 37950802, capital: ["Varsovie"], languages: { pol: "Polonais" }, currencies: { PLN: { name: "Złoty polonais", symbol: "zł" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/pl.png" } },
        { name: { common: "Portugal", official: "République portugaise" }, cca2: "PT", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 10305564, capital: ["Lisbonne"], languages: { por: "Portugais" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/pt.png" } },
        { name: { common: "République tchèque", official: "République tchèque" }, cca2: "CZ", continents: ["Europe"], region: "Europe", subregion: "Europe centrale", population: 10698896, capital: ["Prague"], languages: { ces: "Tchèque", slk: "Slovaque" }, currencies: { CZK: { name: "Couronne tchèque", symbol: "Kč" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/cz.png" } },
        { name: { common: "Roumanie", official: "Roumanie" }, cca2: "RO", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Est", population: 19286123, capital: ["Bucarest"], languages: { ron: "Roumain" }, currencies: { RON: { name: "Leu roumain", symbol: "lei" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/ro.png" } },
        { name: { common: "Royaume-Uni", official: "Royaume-Uni de Grande-Bretagne et d'Irlande du Nord" }, cca2: "GB", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 67215293, capital: ["Londres"], languages: { eng: "Anglais" }, currencies: { GBP: { name: "Livre sterling", symbol: "£" } }, timezones: ["UTC+00:00"], flags: { png: "https://flagcdn.com/w320/gb.png" } },
        { name: { common: "Russie", official: "Fédération de Russie" }, cca2: "RU", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Est", population: 144104080, capital: ["Moscou"], languages: { rus: "Russe" }, currencies: { RUB: { name: "Rouble russe", symbol: "₽" } }, timezones: ["UTC+02:00", "UTC+03:00", "UTC+04:00", "UTC+05:00", "UTC+06:00", "UTC+07:00", "UTC+08:00", "UTC+09:00", "UTC+10:00", "UTC+11:00", "UTC+12:00"], flags: { png: "https://flagcdn.com/w320/ru.png" } },
        { name: { common: "Saint-Marin", official: "République de Saint-Marin" }, cca2: "SM", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 33938, capital: ["Saint-Marin"], languages: { ita: "Italien" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/sm.png" } },
        { name: { common: "Serbie", official: "République de Serbie" }, cca2: "RS", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 6908224, capital: ["Belgrade"], languages: { srp: "Serbe" }, currencies: { RSD: { name: "Dinar serbe", symbol: "дин." } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/rs.png" } },
        { name: { common: "Slovaquie", official: "République slovaque" }, cca2: "SK", continents: ["Europe"], region: "Europe", subregion: "Europe centrale", population: 5458827, capital: ["Bratislava"], languages: { slk: "Slovaque" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/sk.png" } },
        { name: { common: "Slovénie", official: "République de Slovénie" }, cca2: "SI", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 2100126, capital: ["Ljubljana"], languages: { slv: "Slovène" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/si.png" } },
        { name: { common: "Suède", official: "Royaume de Suède" }, cca2: "SE", continents: ["Europe"], region: "Europe", subregion: "Europe du Nord", population: 10353442, capital: ["Stockholm"], languages: { swe: "Suédois" }, currencies: { SEK: { name: "Couronne suédoise", symbol: "kr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/se.png" } },
        { name: { common: "Suisse", official: "Confédération suisse" }, cca2: "CH", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Ouest", population: 8654622, capital: ["Berne"], languages: { fra: "Français", deu: "Allemand", ita: "Italien", roh: "Romanche" }, currencies: { CHF: { name: "Franc suisse", symbol: "Fr" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/ch.png" } },
        { name: { common: "Ukraine", official: "Ukraine" }, cca2: "UA", continents: ["Europe"], region: "Europe", subregion: "Europe de l'Est", population: 44134693, capital: ["Kiev"], languages: { ukr: "Ukrainien" }, currencies: { UAH: { name: "Hryvnia ukrainienne", symbol: "₴" } }, timezones: ["UTC+02:00"], flags: { png: "https://flagcdn.com/w320/ua.png" } },
        { name: { common: "Vatican", official: "Cité du Vatican" }, cca2: "VA", continents: ["Europe"], region: "Europe", subregion: "Europe du Sud", population: 451, capital: ["Vatican"], languages: { ita: "Italien", lat: "Latin" }, currencies: { EUR: { name: "Euro", symbol: "€" } }, timezones: ["UTC+01:00"], flags: { png: "https://flagcdn.com/w320/va.png" } },

        // Amérique du Nord (23 pays)
        { name: { common: "Antigua-et-Barbuda", official: "Antigua-et-Barbuda" }, cca2: "AG", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 97928, capital: ["Saint John's"], languages: { eng: "Anglais" }, currencies: { XCD: { name: "Dollar des Caraïbes orientales", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/ag.png" } },
        { name: { common: "Bahamas", official: "Commonwealth des Bahamas" }, cca2: "BS", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 393248, capital: ["Nassau"], languages: { eng: "Anglais" }, currencies: { BSD: { name: "Dollar bahaméen", symbol: "$" } }, timezones: ["UTC-05:00"], flags: { png: "https://flagcdn.com/w320/bs.png" } },
        { name: { common: "Barbade", official: "Barbade" }, cca2: "BB", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 287371, capital: ["Bridgetown"], languages: { eng: "Anglais" }, currencies: { BBD: { name: "Dollar barbadien", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/bb.png" } },
        { name: { common: "Belize", official: "Belize" }, cca2: "BZ", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique centrale", population: 397621, capital: ["Belmopan"], languages: { bjz: "Bélizien", eng: "Anglais" }, currencies: { BZD: { name: "Dollar bélizien", symbol: "$" } }, timezones: ["UTC-06:00"], flags: { png: "https://flagcdn.com/w320/bz.png" } },
        { name: { common: "Canada", official: "Canada" }, cca2: "CA", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique du Nord", population: 38005238, capital: ["Ottawa"], languages: { eng: "Anglais", fra: "Français" }, currencies: { CAD: { name: "Dollar canadien", symbol: "$" } }, timezones: ["UTC-08:00", "UTC-07:00", "UTC-06:00", "UTC-05:00", "UTC-04:00", "UTC-03:30"], flags: { png: "https://flagcdn.com/w320/ca.png" } },
        { name: { common: "Costa Rica", official: "République du Costa Rica" }, cca2: "CR", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique centrale", population: 5094114, capital: ["San José"], languages: { spa: "Espagnol" }, currencies: { CRC: { name: "Colón costaricien", symbol: "₡" } }, timezones: ["UTC-06:00"], flags: { png: "https://flagcdn.com/w320/cr.png" } },
        { name: { common: "Cuba", official: "République de Cuba" }, cca2: "CU", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 11326616, capital: ["La Havane"], languages: { spa: "Espagnol" }, currencies: { CUC: { name: "Peso cubain convertible", symbol: "$" }, CUP: { name: "Peso cubain", symbol: "$" } }, timezones: ["UTC-05:00"], flags: { png: "https://flagcdn.com/w320/cu.png" } },
        { name: { common: "Dominique", official: "Commonwealth de la Dominique" }, cca2: "DM", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 71991, capital: ["Roseau"], languages: { eng: "Anglais" }, currencies: { XCD: { name: "Dollar des Caraïbes orientales", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/dm.png" } },
        { name: { common: "États-Unis", official: "États-Unis d'Amérique" }, cca2: "US", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique du Nord", population: 329484123, capital: ["Washington D.C."], languages: { eng: "Anglais" }, currencies: { USD: { name: "Dollar américain", symbol: "$" } }, timezones: ["UTC-12:00", "UTC-11:00", "UTC-10:00", "UTC-09:00", "UTC-08:00", "UTC-07:00", "UTC-06:00", "UTC-05:00", "UTC-04:00", "UTC+10:00", "UTC+12:00"], flags: { png: "https://flagcdn.com/w320/us.png" } },
        { name: { common: "Grenade", official: "Grenade" }, cca2: "GD", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 112519, capital: ["Saint George's"], languages: { eng: "Anglais" }, currencies: { XCD: { name: "Dollar des Caraïbes orientales", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/gd.png" } },
        { name: { common: "Guatemala", official: "République du Guatemala" }, cca2: "GT", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique centrale", population: 16858333, capital: ["Guatemala City"], languages: { spa: "Espagnol" }, currencies: { GTQ: { name: "Quetzal guatémaltèque", symbol: "Q" } }, timezones: ["UTC-06:00"], flags: { png: "https://flagcdn.com/w320/gt.png" } },
        { name: { common: "Haïti", official: "République d'Haïti" }, cca2: "HT", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 11402533, capital: ["Port-au-Prince"], languages: { fra: "Français", hat: "Créole haïtien" }, currencies: { HTG: { name: "Gourde haïtienne", symbol: "G" } }, timezones: ["UTC-05:00"], flags: { png: "https://flagcdn.com/w320/ht.png" } },
        { name: { common: "Honduras", official: "République du Honduras" }, cca2: "HN", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique centrale", population: 9904608, capital: ["Tegucigalpa"], languages: { spa: "Espagnol" }, currencies: { HNL: { name: "Lempira hondurien", symbol: "L" } }, timezones: ["UTC-06:00"], flags: { png: "https://flagcdn.com/w320/hn.png" } },
        { name: { common: "Jamaïque", official: "Jamaïque" }, cca2: "JM", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 2961161, capital: ["Kingston"], languages: { eng: "Anglais", jam: "Créole jamaïcain" }, currencies: { JMD: { name: "Dollar jamaïcain", symbol: "$" } }, timezones: ["UTC-05:00"], flags: { png: "https://flagcdn.com/w320/jm.png" } },
        { name: { common: "Mexique", official: "États-Unis du Mexique" }, cca2: "MX", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique du Nord", population: 128932753, capital: ["Mexico"], languages: { spa: "Espagnol" }, currencies: { MXN: { name: "Peso mexicain", symbol: "$" } }, timezones: ["UTC-08:00", "UTC-07:00", "UTC-06:00"], flags: { png: "https://flagcdn.com/w320/mx.png" } },
        { name: { common: "Nicaragua", official: "République du Nicaragua" }, cca2: "NI", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique centrale", population: 6624554, capital: ["Managua"], languages: { spa: "Espagnol" }, currencies: { NIO: { name: "Córdoba oro nicaraguayen", symbol: "C$" } }, timezones: ["UTC-06:00"], flags: { png: "https://flagcdn.com/w320/ni.png" } },
        { name: { common: "Panama", official: "République du Panama" }, cca2: "PA", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique centrale", population: 4314768, capital: ["Panama City"], languages: { spa: "Espagnol" }, currencies: { PAB: { name: "Balboa panaméen", symbol: "B/." }, USD: { name: "Dollar américain", symbol: "$" } }, timezones: ["UTC-05:00"], flags: { png: "https://flagcdn.com/w320/pa.png" } },
        { name: { common: "République dominicaine", official: "République dominicaine" }, cca2: "DO", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 10847904, capital: ["Saint-Domingue"], languages: { spa: "Espagnol" }, currencies: { DOP: { name: "Peso dominicain", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/do.png" } },
        { name: { common: "Saint-Christophe-et-Niévès", official: "Fédération de Saint-Christophe-et-Niévès" }, cca2: "KN", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 53192, capital: ["Basseterre"], languages: { eng: "Anglais" }, currencies: { XCD: { name: "Dollar des Caraïbes orientales", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/kn.png" } },
        { name: { common: "Sainte-Lucie", official: "Sainte-Lucie" }, cca2: "LC", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 183629, capital: ["Castries"], languages: { eng: "Anglais" }, currencies: { XCD: { name: "Dollar des Caraïbes orientales", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/lc.png" } },
        { name: { common: "Saint-Vincent-et-les-Grenadines", official: "Saint-Vincent-et-les-Grenadines" }, cca2: "VC", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 110947, capital: ["Kingstown"], languages: { eng: "Anglais" }, currencies: { XCD: { name: "Dollar des Caraïbes orientales", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/vc.png" } },
        { name: { common: "Salvador", official: "République du Salvador" }, cca2: "SV", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Amérique centrale", population: 6486201, capital: ["San Salvador"], languages: { spa: "Espagnol" }, currencies: { USD: { name: "Dollar américain", symbol: "$" } }, timezones: ["UTC-06:00"], flags: { png: "https://flagcdn.com/w320/sv.png" } },
        { name: { common: "Trinité-et-Tobago", official: "République de Trinité-et-Tobago" }, cca2: "TT", continents: ["Amérique du Nord"], region: "Amériques", subregion: "Caraïbes", population: 1399491, capital: ["Port-d'Espagne"], languages: { eng: "Anglais" }, currencies: { TTD: { name: "Dollar de Trinité-et-Tobago", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/tt.png" } },

        // Amérique du Sud (12 pays)
        { name: { common: "Argentine", official: "République argentine" }, cca2: "AR", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 45376763, capital: ["Buenos Aires"], languages: { grn: "Guarani", spa: "Espagnol" }, currencies: { ARS: { name: "Peso argentin", symbol: "$" } }, timezones: ["UTC-03:00"], flags: { png: "https://flagcdn.com/w320/ar.png" } },
        { name: { common: "Bolivie", official: "État plurinational de Bolivie" }, cca2: "BO", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 11673029, capital: ["Sucre"], languages: { aym: "Aymara", grn: "Guarani", que: "Quechua", spa: "Espagnol" }, currencies: { BOB: { name: "Boliviano bolivien", symbol: "Bs." } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/bo.png" } },
        { name: { common: "Brésil", official: "République fédérative du Brésil" }, cca2: "BR", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 212559409, capital: ["Brasília"], languages: { por: "Portugais" }, currencies: { BRL: { name: "Real brésilien", symbol: "R$" } }, timezones: ["UTC-05:00", "UTC-04:00", "UTC-03:00", "UTC-02:00"], flags: { png: "https://flagcdn.com/w320/br.png" } },
        { name: { common: "Chili", official: "République du Chili" }, cca2: "CL", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 19116209, capital: ["Santiago"], languages: { spa: "Espagnol" }, currencies: { CLP: { name: "Peso chilien", symbol: "$" } }, timezones: ["UTC-06:00", "UTC-04:00"], flags: { png: "https://flagcdn.com/w320/cl.png" } },
        { name: { common: "Colombie", official: "République de Colombie" }, cca2: "CO", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 50882884, capital: ["Bogotá"], languages: { spa: "Espagnol" }, currencies: { COP: { name: "Peso colombien", symbol: "$" } }, timezones: ["UTC-05:00"], flags: { png: "https://flagcdn.com/w320/co.png" } },
        { name: { common: "Équateur", official: "République de l'Équateur" }, cca2: "EC", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 17643060, capital: ["Quito"], languages: { spa: "Espagnol" }, currencies: { USD: { name: "Dollar américain", symbol: "$" } }, timezones: ["UTC-06:00", "UTC-05:00"], flags: { png: "https://flagcdn.com/w320/ec.png" } },
        { name: { common: "Guyana", official: "République coopérative du Guyana" }, cca2: "GY", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 786559, capital: ["Georgetown"], languages: { eng: "Anglais" }, currencies: { GYD: { name: "Dollar guyanien", symbol: "$" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/gy.png" } },
        { name: { common: "Paraguay", official: "République du Paraguay" }, cca2: "PY", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 7132530, capital: ["Asuncion"], languages: { grn: "Guarani", spa: "Espagnol" }, currencies: { PYG: { name: "Guaraní paraguayen", symbol: "₲" } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/py.png" } },
        { name: { common: "Pérou", official: "République du Pérou" }, cca2: "PE", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 32971846, capital: ["Lima"], languages: { aym: "Aymara", que: "Quechua", spa: "Espagnol" }, currencies: { PEN: { name: "Sol péruvien", symbol: "S/ " } }, timezones: ["UTC-05:00"], flags: { png: "https://flagcdn.com/w320/pe.png" } },
        { name: { common: "Suriname", official: "République du Suriname" }, cca2: "SR", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 586634, capital: ["Paramaribo"], languages: { nld: "Néerlandais" }, currencies: { SRD: { name: "Dollar surinamais", symbol: "$" } }, timezones: ["UTC-03:00"], flags: { png: "https://flagcdn.com/w320/sr.png" } },
        { name: { common: "Uruguay", official: "République orientale de l'Uruguay" }, cca2: "UY", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 3473727, capital: ["Montevideo"], languages: { spa: "Espagnol" }, currencies: { UYU: { name: "Peso uruguayen", symbol: "$" } }, timezones: ["UTC-03:00"], flags: { png: "https://flagcdn.com/w320/uy.png" } },
        { name: { common: "Venezuela", official: "République bolivarienne du Venezuela" }, cca2: "VE", continents: ["Amérique du Sud"], region: "Amériques", subregion: "Amérique du Sud", population: 28435943, capital: ["Caracas"], languages: { spa: "Espagnol" }, currencies: { VES: { name: "Bolívar souverain vénézuélien", symbol: "Bs.S." } }, timezones: ["UTC-04:00"], flags: { png: "https://flagcdn.com/w320/ve.png" } },

        // Océanie (14 pays)
        { name: { common: "Australie", official: "Commonwealth d'Australie" }, cca2: "AU", continents: ["Océanie"], region: "Océanie", subregion: "Australie et Nouvelle-Zélande", population: 25687041, capital: ["Canberra"], languages: { eng: "Anglais" }, currencies: { AUD: { name: "Dollar australien", symbol: "$" } }, timezones: ["UTC+05:00", "UTC+06:30", "UTC+07:00", "UTC+08:00", "UTC+09:30", "UTC+10:00", "UTC+10:30", "UTC+11:30"], flags: { png: "https://flagcdn.com/w320/au.png" } },
        { name: { common: "Fidji", official: "République des Fidji" }, cca2: "FJ", continents: ["Océanie"], region: "Océanie", subregion: "Mélanésie", population: 896444, capital: ["Suva"], languages: { eng: "Anglais", fij: "Fidjien", hif: "Hindi fidjien" }, currencies: { FJD: { name: "Dollar fidjien", symbol: "$" } }, timezones: ["UTC+12:00"], flags: { png: "https://flagcdn.com/w320/fj.png" } },
        { name: { common: "Kiribati", official: "République de Kiribati" }, cca2: "KI", continents: ["Océanie"], region: "Océanie", subregion: "Micronésie", population: 119446, capital: ["Tarawa-Sud"], languages: { eng: "Anglais", gil: "Gilbertin" }, currencies: { AUD: { name: "Dollar australien", symbol: "$" }, KID: { name: "Dollar de Kiribati", symbol: "$" } }, timezones: ["UTC+12:00", "UTC+13:00", "UTC+14:00"], flags: { png: "https://flagcdn.com/w320/ki.png" } },
        { name: { common: "Îles Marshall", official: "République des Îles Marshall" }, cca2: "MH", continents: ["Océanie"], region: "Océanie", subregion: "Micronésie", population: 59194, capital: ["Majuro"], languages: { eng: "Anglais", mah: "Marshallais" }, currencies: { USD: { name: "Dollar américain", symbol: "$" } }, timezones: ["UTC+12:00"], flags: { png: "https://flagcdn.com/w320/mh.png" } },
        { name: { common: "Micronésie", official: "États fédérés de Micronésie" }, cca2: "FM", continents: ["Océanie"], region: "Océanie", subregion: "Micronésie", population: 115021, capital: ["Palikir"], languages: { eng: "Anglais" }, currencies: { USD: { name: "Dollar américain", symbol: "$" } }, timezones: ["UTC+10:00", "UTC+11:00"], flags: { png: "https://flagcdn.com/w320/fm.png" } },
        { name: { common: "Nauru", official: "République de Nauru" }, cca2: "NR", continents: ["Océanie"], region: "Océanie", subregion: "Micronésie", population: 10834, capital: ["Yaren"], languages: { eng: "Anglais", nau: "Nauruan" }, currencies: { AUD: { name: "Dollar australien", symbol: "$" } }, timezones: ["UTC+12:00"], flags: { png: "https://flagcdn.com/w320/nr.png" } },
        { name: { common: "Nouvelle-Zélande", official: "Nouvelle-Zélande" }, cca2: "NZ", continents: ["Océanie"], region: "Océanie", subregion: "Australie et Nouvelle-Zélande", population: 5084300, capital: ["Wellington"], languages: { eng: "Anglais", mri: "Maori", nzs: "Langue des signes néo-zélandaise" }, currencies: { NZD: { name: "Dollar néo-zélandais", symbol: "$" } }, timezones: ["UTC-11:00", "UTC-10:00", "UTC+12:00", "UTC+12:45", "UTC+13:00"], flags: { png: "https://flagcdn.com/w320/nz.png" } },
        { name: { common: "Palaos", official: "République des Palaos" }, cca2: "PW", continents: ["Océanie"], region: "Océanie", subregion: "Micronésie", population: 18092, capital: ["Ngerulmud"], languages: { eng: "Anglais", pau: "Paluan" }, currencies: { USD: { name: "Dollar américain", symbol: "$" } }, timezones: ["UTC+09:00"], flags: { png: "https://flagcdn.com/w320/pw.png" } },
        { name: { common: "Papouasie-Nouvelle-Guinée", official: "État indépendant de Papouasie-Nouvelle-Guinée" }, cca2: "PG", continents: ["Océanie"], region: "Océanie", subregion: "Mélanésie", population: 8947027, capital: ["Port Moresby"], languages: { eng: "Anglais", hmo: "Hiri motu", tpi: "Tok pisin" }, currencies: { PGK: { name: "Kina papouan-néo-guinéen", symbol: "K" } }, timezones: ["UTC+10:00"], flags: { png: "https://flagcdn.com/w320/pg.png" } },
        { name: { common: "Samoa", official: "État indépendant des Samoa" }, cca2: "WS", continents: ["Océanie"], region: "Océanie", subregion: "Polynésie", population: 198410, capital: ["Apia"], languages: { eng: "Anglais", smo: "Samoan" }, currencies: { WST: { name: "Tala samoan", symbol: "T" } }, timezones: ["UTC+13:00"], flags: { png: "https://flagcdn.com/w320/ws.png" } },
        { name: { common: "Îles Salomon", official: "Îles Salomon" }, cca2: "SB", continents: ["Océanie"], region: "Océanie", subregion: "Mélanésie", population: 686878, capital: ["Honiara"], languages: { eng: "Anglais" }, currencies: { SBD: { name: "Dollar des îles Salomon", symbol: "$" } }, timezones: ["UTC+11:00"], flags: { png: "https://flagcdn.com/w320/sb.png" } },
        { name: { common: "Tonga", official: "Royaume des Tonga" }, cca2: "TO", continents: ["Océanie"], region: "Océanie", subregion: "Polynésie", population: 105697, capital: ["Nuku'alofa"], languages: { eng: "Anglais", ton: "Tongien" }, currencies: { TOP: { name: "Pa'anga tongan", symbol: "T$" } }, timezones: ["UTC+13:00"], flags: { png: "https://flagcdn.com/w320/to.png" } },
        { name: { common: "Tuvalu", official: "Tuvalu" }, cca2: "TV", continents: ["Océanie"], region: "Océanie", subregion: "Polynésie", population: 11792, capital: ["Funafuti"], languages: { eng: "Anglais", tvl: "Tuvaluan" }, currencies: { AUD: { name: "Dollar australien", symbol: "$" }, TVD: { name: "Dollar de Tuvalu", symbol: "$" } }, timezones: ["UTC+12:00"], flags: { png: "https://flagcdn.com/w320/tv.png" } },
        { name: { common: "Vanuatu", official: "République de Vanuatu" }, cca2: "VU", continents: ["Océanie"], region: "Océanie", subregion: "Mélanésie", population: 307150, capital: ["Port-Vila"], languages: { bis: "Bichlamar", eng: "Anglais", fra: "Français" }, currencies: { VUV: { name: "Vatu vanuatuan", symbol: "VT" } }, timezones: ["UTC+11:00"], flags: { png: "https://flagcdn.com/w320/vu.png" } }
    ];

    allCountries = completeCountries.map(country => ({
        ...country,
        continent: country.continents[0]
    })).sort((a, b) => a.name.common.localeCompare(b.name.common));

    currentFilteredCountries = [...allCountries];
    isCountriesLoaded = true;
    updateResultsCount(allCountries.length);
    
    // Mettre à jour le dropdown avec les pays chargés
    updateDropdownOptions(currentFilteredCountries);
    
    updateResultMessage(`${allCountries.length} pays chargés (liste complète mondiale)`, 'success');
}

// Fonction pour filtrer les pays
function filterCountries() {
    const searchInput = document.getElementById('searchInput');
    const continentFilter = document.getElementById('continentFilter');
    
    if (!searchInput || !continentFilter) {
        console.error('Éléments de recherche non trouvés');
        return;
    }
    
    const searchTerm = searchInput.value.toLowerCase();
    const continentValue = continentFilter.value;
    
    console.log(`Filtrage: recherche="${searchTerm}", continent="${continentValue}"`);
    
    const filtered = allCountries.filter(country => {
        const countryName = country.name.common || '';
        const matchesSearch = countryName.toLowerCase().includes(searchTerm);
        
        // Comparaison plus robuste pour les continents
        const matchesContinent = !continentValue || 
                               country.continent === continentValue ||
                               (country.continents && country.continents.includes(continentValue));
        
        return matchesSearch && matchesContinent;
    });
    
    currentFilteredCountries = filtered;
    console.log(`${filtered.length} pays trouvés après filtrage`);
    updateResultsCount(filtered.length);
    
    // Mettre à jour le dropdown avec les pays filtrés
    updateDropdownOptions(filtered);
}

// Mettre à jour le compteur de résultats
function updateResultsCount(count) {
    const label = document.querySelector('label[for="countryDropdown"]');
    if (label) {
        const totalCount = allCountries.length;
        if (count === totalCount) {
            label.textContent = `📋 Choisir un pays (${totalCount} pays)`;
        } else {
            label.textContent = `📋 Choisir un pays (${count}/${totalCount} pays)`;
        }
    }
}

// Fonction pour obtenir l'emoji drapeau
function getFlagEmoji(countryCode) {
    if (!countryCode || countryCode === 'XX') return '🏴';
    try {
        const codePoints = [...countryCode.toUpperCase()].map(char => 
            127397 + char.charCodeAt()
        );
        return String.fromCodePoint(...codePoints);
    } catch (error) {
        console.warn(`Erreur emoji drapeau pour ${countryCode}:`, error);
        return '🏴';
    }
}

// Fonction pour récupérer les informations d'un pays
async function fetchCountryInfo(countryName) {
    try {
        console.log(`Recherche d'informations pour: ${countryName}`);
        
        const resultDiv = document.getElementById("result");
        if (!resultDiv) {
            throw new Error('Élément result non trouvé');
        }
        
        resultDiv.innerHTML = `
            <div class="loading">
                🔍 Recherche d'informations pour <strong>${countryName}</strong>...
            </div>
        `;

        const country = allCountries.find(c => c.name.common === countryName);
        
        if (!country) {
            throw new Error(`Aucune information trouvée pour "${countryName}"`);
        }

        displayCountryInfo(country);

    } catch (error) {
        console.error('Erreur fetchCountryInfo:', error);
        const resultDiv = document.getElementById("result");
        if (resultDiv) {
            resultDiv.innerHTML = `
                <div class="error">
                    ❌ Erreur de chargement
                    <p style="margin-top: 10px; font-size: 14px; font-weight: normal;">
                        ${error.message}
                        <br>Vérifiez l'orthographe ou essayez un autre pays.
                    </p>
                    <button class="retry-btn" onclick="location.reload()">
                        🔄 Réessayer
                    </button>
                </div>
            `;
        }
    }
}

// Fonction pour afficher les informations du pays
function displayCountryInfo(country) {
    console.log('Affichage des informations pour:', country.name.common);
    
    const officialName = country.name.official || 'Non spécifié';
    const continent = country.continents?.[0] || 'Non spécifié';
    const region = country.region || 'Non spécifié';
    const subregion = country.subregion || '';
    const population = country.population ? country.population.toLocaleString() : 'Non spécifiée';
    const capital = country.capital ? country.capital.join(', ') : 'Non spécifiée';
    
    let languagesText = 'Non spécifiées';
    if (country.languages && Object.keys(country.languages).length > 0) {
        languagesText = Object.values(country.languages).join(", ");
    }
    
    let currenciesText = 'Non spécifiée';
    if (country.currencies && Object.keys(country.currencies).length > 0) {
        currenciesText = Object.values(country.currencies).map(c => 
            `${c.name} (${c.symbol || 'sans symbole'})`
        ).join(", ");
    }
    
    const timezone = country.timezones?.[0] || 'Non spécifié';
    
    const resultDiv = document.getElementById("result");
    if (resultDiv) {
        resultDiv.innerHTML = `
            <div class="country-card">
                <div class="flag-container">
                    <img src="${country.flags?.png || ''}" 
                         alt="Drapeau du ${country.name.common}" 
                         class="flag-image"
                         onerror="this.style.display='none'">
                    <p style="margin-top: 15px; font-size: 16px; color: #666; font-weight: bold;">
                        ${getFlagEmoji(country.cca2)} ${country.name.common}
                    </p>
                </div>
                <div class="country-info">
                    <h2>📋 Informations détaillées</h2>
                    <p><strong>🏛️ Nom officiel:</strong> ${officialName}</p>
                    <p><strong>🌍 Continent:</strong> ${continent}</p>
                    <p><strong>📍 Région:</strong> ${region} ${subregion ? `- ${subregion}` : ''}</p>
                    <p><strong>👥 Population:</strong> ${population} habitants</p>
                    <p><strong>🏙️ Capitale:</strong> ${capital}</p>
                    <p><strong>🗣️ Langues:</strong> ${languagesText}</p>
                    <p><strong>💰 Monnaie:</strong> ${currenciesText}</p>
                    <p><strong>🇺🇳 Code pays:</strong> ${country.cca2}</p>
                    <p><strong>🕒 Fuseau horaire:</strong> ${timezone}</p>
                    <p><strong>🎌 Statut:</strong> ✅ Indépendant | 🇺🇳 Membre ONU</p>
                </div>
            </div>
        `;
    }
}

// Mettre à jour le message de résultat
function updateResultMessage(message, type = 'success') {
    const resultDiv = document.getElementById('result');
    if (resultDiv) {
        resultDiv.innerHTML = `
            <div class="${type}">
                ${type === 'success' ? '✅' : '⚠️'} ${message}
                <p style="margin-top: 10px; font-size: 14px; font-weight: normal;">
                    Sélectionnez un pays pour voir ses informations détaillées.
                </p>
            </div>
        `;
    }
}