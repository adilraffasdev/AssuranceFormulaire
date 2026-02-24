document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('insuranceForm');
  const nextBtn = document.getElementById('nextBtn');
  const secondGroup = document.getElementById('secondGroup');

  function showToast(msg){
    const t = document.createElement('div');
    t.className='toast'; t.textContent=msg; document.body.appendChild(t);
    setTimeout(()=>{t.style.opacity='0'; try{t.remove();}catch(e){} },1800);
  }

  function allFilled(fields){
    for(const name of fields){
      const el = form.elements[name];
      if(!el) return false;
      const val = (el.value || '').toString().trim();
      if(val === '') return false;
    }
    return true;
  }

  const firstGroupFields = ['nom','prenom','numPersonneCharge','situationFamiliale','villeAffectation','tel','dateEmbauche','rib'];

  // Ensure second group hidden initially
  if(secondGroup) secondGroup.classList.add('hidden');

  let revealed = false;
  const slides = document.querySelector('.slides');
  const steps = Array.from(document.querySelectorAll('.step'));
  const prevBtn = document.getElementById('prevBtn');

  // ensure second slide hidden initially to avoid layout flicker
  if(slides){
    const sEls = slides.querySelectorAll('.slide');
    if(sEls[1]) sEls[1].style.display = 'none';
  }

  nextBtn.addEventListener('click', (e) => {
    if(!revealed){
      e.preventDefault();
      // attempt to reveal: validate and build dependents
      if(!allFilled(firstGroupFields)){
        showToast("Merci de remplir tous les champs de l'Employé avant de continuer");
        return;
      }
      const countRaw = form.elements['numPersonneCharge'] ? form.elements['numPersonneCharge'].value : '';
      const count = parseInt(countRaw,10);
      if(isNaN(count) || count < 0){
        showToast('Le nombre de personnes prises en charge est invalide');
        return;
      }

      const container = document.getElementById('dependentsContainer');
      console.log('Dependents count parsed:', count);
      showToast('Génération de ' + count + ' personnes prises en charge');
      if(!container) { console.warn('dependentsContainer not found'); return; }
      container.innerHTML = '';

      if(count >= 1){
        const spouseHTML = `
          <div class="dependent-panel">
            <div class="dependent-header">Conjoint(e)</div>
            <div class="dependent-grid">
              <label class="field"><span>Nom</span><input name="spouse_nom" autocomplete="family-name"/></label>
              <label class="field"><span>Prénom</span><input name="spouse_prenom" autocomplete="given-name"/></label>
              <label class="field"><span>Lien parenté</span><select name="spouse_lien" autocomplete="off"><option value="Conjoint">Conjoint</option><option value="Conjointe">Conjointe</option></select></label>
              <label class="field"><span>Sexe</span><select name="spouse_sexe" autocomplete="off"><option value="M">M</option><option value="F">F</option></select></label>
              <label class="field"><span>Date Naissance</span><input type="date" name="spouse_dob" autocomplete="bday"/></label>
              <label class="field"><span>CIN</span><input name="spouse_cin" autocomplete="off"/></label>
              <label class="field"><span>E_handicapé</span><select name="spouse_handicape" autocomplete="off"><option value="Non">Non</option><option value="Oui">Oui</option></select></label>
            </div>
          </div>
        `;
        container.insertAdjacentHTML('beforeend', spouseHTML);
        console.log('Inserted spouse panel');
      }

      const childrenCount = Math.max(0, count - 1);
      for(let i=1;i<=childrenCount;i++){
        const childHTML = `
          <div class="dependent-panel">
            <div class="dependent-header">Enfant ${i}</div>
            <div class="dependent-grid">
              <label class="field"><span>Nom</span><input name="child${i}_nom" autocomplete="family-name"/></label>
              <label class="field"><span>Prénom</span><input name="child${i}_prenom" autocomplete="given-name"/></label>
              <label class="field"><span>Lien parenté</span><select name="child${i}_lien" autocomplete="off"><option value="Enfant">Enfant</option></select></label>
              <label class="field"><span>Sexe</span><select name="child${i}_sexe" autocomplete="off"><option value="M">M</option><option value="F">F</option></select></label>
              <label class="field"><span>Date Naissance</span><input type="date" name="child${i}_dob" autocomplete="bday"/></label>
              <label class="field"><span>CIN</span><input name="child${i}_cin" autocomplete="off"/></label>
              <label class="field"><span>E_handicapé</span><select name="child${i}_handicape" autocomplete="off"><option value="Non">Non</option><option value="Oui">Oui</option></select></label>
            </div>
          </div>
        `;
        container.insertAdjacentHTML('beforeend', childHTML);
        console.log('Inserted child panel', i);
      }

      // debug: ensure container has content
      console.log('dependents html length:', container.innerHTML.length);
      console.log('dependents children:', container.children.length);

      secondGroup.classList.remove('hidden');
      try{
        const slideEl = secondGroup.closest('.slide');
        if(slideEl) { slideEl.style.display = 'block'; slideEl.style.minHeight = '120px'; }
        container.style.display = 'block'; container.style.minHeight = '120px';
      }catch(e){console.warn(e)}
      revealed = true;
      nextBtn.textContent = 'Envoyer';
      nextBtn.type = 'submit';
      // show second slide and hide first to avoid transform repaint issues
      if(slides){
        const sEls = slides.querySelectorAll('.slide');
        if(sEls[0]) sEls[0].style.display = 'none';
        if(sEls[1]) sEls[1].style.display = 'block';
      }
      steps.forEach(s=>s.classList.remove('active'));
      const s2 = steps.find(s=>s.dataset.step==='2'); if(s2) s2.classList.add('active');
      if(prevBtn) prevBtn.disabled = false;
      secondGroup.scrollIntoView({behavior:'smooth'});
    }
  });

  if(prevBtn){
    prevBtn.addEventListener('click', (e)=>{
      e.preventDefault();
      if(revealed){
        // act like 'Précédent'
        secondGroup.classList.add('hidden');
        revealed = false;
        nextBtn.textContent = 'Suivant';
        nextBtn.type = 'button';
        if(slides){
          const sEls = slides.querySelectorAll('.slide');
          if(sEls[0]) sEls[0].style.display = 'block';
          if(sEls[1]) sEls[1].style.display = 'none';
        }
        steps.forEach(s=>s.classList.remove('active'));
        const s1 = steps.find(s=>s.dataset.step==='1'); if(s1) s1.classList.add('active');
        prevBtn.disabled = true;
      }
    });
  }

form.addEventListener('submit', function(e){
  e.preventDefault();
  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxKoqVt_Sn5sSAU8D8ld_UdCLrm2XenOr6qYgBo1ZSYb2BGvBXGELeguWAXmduefVQfIw/exec"; 
  const today = new Date().toISOString().split('T')[0];
  const numeroAdhesion = "ADH-" + Date.now();

  const sendRow = (data)=>{
    // Use fetch to send data reliably without race conditions
    const params = new URLSearchParams();
    for(let key in data){
      params.append(key, data[key]);
    }

    fetch(SCRIPT_URL, {
      method: "POST",
      body: params,
      mode: "no-cors"
    }).catch(e => console.error(e));
  };

  // Capture common employee data to reuse in dependent rows
  const empNom = document.querySelector('[name="nom"]').value;
  const empPrenom = document.querySelector('[name="prenom"]').value;
  const empSituation = document.querySelector('[name="situationFamiliale"]').value;
  const empDateEmb = document.querySelector('[name="dateEmbauche"]').value;
  const empRib = document.querySelector('[name="rib"]').value;
  const empVille = document.querySelector('[name="villeAffectation"]').value;
  const empTel = document.querySelector('[name="tel"]').value;
  const empCharge = document.querySelector('[name="numPersonneCharge"]').value;

  let dataSent = false;

  // Spouse row
  const spouseNom = document.querySelector('[name="spouse_nom"]');
  if(spouseNom && spouseNom.value.trim() !== ""){
    dataSent = true;
    sendRow({
      Numeroadhesion: numeroAdhesion,
      Numeropersonnecharge: empCharge,
      Nom: spouseNom.value,
      Prenom: document.querySelector('[name="spouse_prenom"]').value,
      Situationfamiliale: empSituation,
      Lienparente: document.querySelector('[name="spouse_lien"]').value,
      Sexe: document.querySelector('[name="spouse_sexe"]').value,
      DateNaissance: document.querySelector('[name="spouse_dob"]').value,
      CIN: document.querySelector('[name="spouse_cin"]').value,
      RIB: empRib,
      DateAdhsion: today,
      DateEmbauche: empDateEmb,
      Handicap: document.querySelector('[name="spouse_handicape"]').value,
      Villeaffectation: empVille,
      TEL: empTel,
      nomemploye: empNom,
      prenomemploye: empPrenom
    });
  }

  // Children rows - FIXED VERSION using querySelector
  const numChildren = parseInt(empCharge, 10) - 1;
  console.log("Number of children to process:", numChildren);
  
  for(let i = 1; i <= numChildren; i++){
    const childNom = document.querySelector(`[name="child${i}_nom"]`);
    
    if(childNom && childNom.value.trim() !== ""){
      console.log(`Processing child ${i}:`, childNom.value);
      dataSent = true;
      
      sendRow({
        Numeroadhesion: numeroAdhesion,
        Numeropersonnecharge: empCharge,
        Nom: childNom.value,
        Prenom: document.querySelector(`[name="child${i}_prenom"]`).value,
        Situationfamiliale: empSituation,
        Lienparente: document.querySelector(`[name="child${i}_lien"]`).value,
        Sexe: document.querySelector(`[name="child${i}_sexe"]`).value,
        DateNaissance: document.querySelector(`[name="child${i}_dob"]`).value,
        CIN: document.querySelector(`[name="child${i}_cin"]`).value,
        RIB: empRib,
        DateAdhsion: today,
        DateEmbauche: empDateEmb,
        Handicap: document.querySelector(`[name="child${i}_handicape"]`).value,
        Villeaffectation: empVille,
        TEL: empTel,
        nomemploye: empNom,
        prenomemploye: empPrenom
      });
    }
  }

  // If no dependents were sent (Single employee), send the employee row alone
  if(!dataSent){
    sendRow({
      Numeroadhesion: numeroAdhesion,
      Numeropersonnecharge: empCharge,
      Nom: empNom,
      Prenom: empPrenom,
      Situationfamiliale: empSituation,
      Lienparente: "",
      Sexe: "",
      DateNaissance: "",
      CIN: "",
      RIB: empRib,
      DateAdhsion: today,
      DateEmbauche: empDateEmb,
      Handicap: "",
      Villeaffectation: empVille,
      TEL: empTel,
      nomemploye: empNom,
      prenomemploye: empPrenom
    });
  }

  showToast("Toutes les données ont été envoyées ✅");
  form.reset();
});
});
