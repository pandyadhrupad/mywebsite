(function(){const r=document.createElement("link").relList;if(r&&r.supports&&r.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))t(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const n of a.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&t(n)}).observe(document,{childList:!0,subtree:!0});function i(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function t(s){if(s.ep)return;s.ep=!0;const a=i(s);fetch(s.href,a)}})();const N=16,W=12,E=N*W,x=.9331,J=40,$=Number((x*J).toFixed(3)),oe={"½":.5,"¼":.25,"¾":.75,"⅓":1/3,"⅔":2/3,"⅛":.125,"⅜":.375,"⅝":.625,"⅞":.875};function ce(e){let r=e.trim();if(!r)throw new Error("Empty numeric expression.");for(const[s,a]of Object.entries(oe))r.includes(s)&&(r=r.replaceAll(s,` ${a}`));if(/^[+-]?\d+(?:\.\d+)?$/.test(r)){const s=Number(r);if(!Number.isFinite(s))throw new Error(`Invalid numeric expression: "${e}"`);return s}const i=r.split(/\s+/).filter(Boolean);let t=0;for(const s of i)if(s.includes("/")){const[a,n]=s.split("/"),l=Number(a),_=Number(n);if(!Number.isFinite(l)||!Number.isFinite(_)||_===0)throw new Error(`Invalid fraction "${s}" in "${e}"`);t+=l/_}else{const a=Number(s);if(!Number.isFinite(a))throw new Error(`Unexpected token "${s}" in "${e}"`);t+=a}return Number(t.toFixed(6))}function q(e,r=0,i=0){if(!Number.isFinite(e)||!Number.isFinite(r)||!Number.isFinite(i))throw new Error("Currency components must be finite numbers.");if(e<0||r<0||i<0)throw new Error("Currency components cannot be negative.");const t=e+r/N+i/E;return Number(t.toFixed(6))}function R(e){if(!Number.isFinite(e)||e<0)throw new Error(`Invalid decimal Rupees value: ${e}`);const r=Math.round(e*E),i=Math.floor(r/E),t=r%E,s=Math.floor(t/W),a=t%W;return{rupees:i,annas:s,pies:a,totalPies:r,decimalRs:Number((r/E).toFixed(6)),formatted:`Rs. ${i}-${s}-${a}`}}function le(e){const r=e.trim();if(!r)throw new Error('Enter a colonial currency expression (e.g., "7 Rs. 8 Annas" or "Rs. 7-8-0").');const i=r.match(/^(?:Rs\.?\s*)?(\d+)\s*-\s*(\d+)(?:\s*-\s*(\d+))?$/i);if(i){const a=Number(i[1]),n=Number(i[2]),l=i[3]?Number(i[3]):0;if(n>=N||l>=W)throw new Error(`Annas must be 0–15 and Pies 0–11 in "${e}".`);return q(a,n,l)}if(/(?:rs\.?|rupees?|annas?|a\.?|pies?|p\.?)/i.test(r)){const a=r.match(/(\d+(?:\.\d+)?)\s*(?:rs\.?|rupees?)/i),n=r.match(/^(?:rs\.?|rupees?)\s*(\d+(?:\.\d+)?)$/i),l=r.match(/(\d+(?:\.\d+)?)\s*(?:annas?|a\b)/i),_=r.match(/(\d+(?:\.\d+)?)\s*(?:pies?|p\b)/i);if(a||n||l||_){const o=a?Number(a[1]):n?Number(n[1]):0,m=l?Number(l[1]):0,f=_?Number(_[1]):0;return q(o,m,f)}}const s=r.match(/^(?:Rs\.?\s*)?(\d+(?:\.\d+)?)$/i);if(s)return Number(Number(s[1]).toFixed(6));throw new Error(`Could not parse "${e}". Try "7 Rs. 8 Annas", "Rs. 7-8-0", or "12 annas 6 pies".`)}function _e(e){const r=e.replace(/seers?\s*(?:per|\/)\s*(?:rupee|re\.?|rs\.?)/gi,"").replace(/seers?/gi,"").trim(),i=ce(r);if(i<=0)throw new Error("Seers per rupee must be greater than zero.");return i}function de(e){if(!Number.isFinite(e)||e<=0)throw new Error("Seers per rupee must be a positive number.");return 1/(e*x)}function V(e){if(!Number.isFinite(e)||e<=0)throw new Error("Seers per rupee must be a positive number.");return J/e}function K(e){return e/x}function T(e){return e/$}const pe=new Intl.NumberFormat("en-IN",{maximumFractionDigits:0});function I(e){return`₹${pe.format(Math.round(e))}`}function h(e,r=1){return e.toFixed(r)}function c(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function k(e,r){const i=e*r;return e<1?`${i.toFixed(1)} hrs (${e.toFixed(2)} days)`:`${e.toFixed(2)} days (${i.toFixed(1)} hrs)`}function ue(e){return`
    <div
      id="decoder-drawer"
      class="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decoder-title"
      ${e.decoderOpen?"":"hidden"}
    >
      <aside class="drawer-panel">
        <div class="drawer-header">
          <div>
            <span class="section-kicker">Reference Tool</span>
            <h2 class="section-title" id="decoder-title" style="margin-top:0.15rem;">
              Colonial Unit &amp; Coinage Decoder
            </h2>
          </div>
          <button type="button" class="btn" id="close-decoder-btn" aria-label="Close decoder">
            Close
          </button>
        </div>

        <div class="decoder-block">
          <label class="field-label" for="decoder-currency-input">
            1. Decode Coinage (Rs. - Annas - Pies)
          </label>
          <input
            id="decoder-currency-input"
            class="field-input tabular"
            type="text"
            value="${c(e.currencyExpression)}"
            placeholder="e.g., 7 Rs. 8 Annas or Rs. 0-12-6"
          />
          <div class="presets-row">
            <button type="button" class="preset-chip" data-currency-sample="7 Rs. 8 Annas">7 Rs. 8 Annas</button>
            <button type="button" class="preset-chip" data-currency-sample="Rs. 0-12-6">Rs. 0-12-6</button>
            <button type="button" class="preset-chip" data-currency-sample="18 Rs. 4 Annas">18 Rs. 4 Annas</button>
          </div>
          <div data-region="decoder-currency-output">
            ${F(e.currencyExpression)}
          </div>
        </div>

        <div class="decoder-block">
          <label class="field-label" for="decoder-seers-input">
            2. Decode Inverse Grain Pricing (Seers per Rupee)
          </label>
          <input
            id="decoder-seers-input"
            class="field-input tabular"
            type="text"
            value="${c(e.seersExpression)}"
            placeholder="e.g., 14.5 seers per rupee or 11 ½"
          />
          <div class="presets-row">
            <button type="button" class="preset-chip" data-seers-sample="14.5 seers per rupee">14.5 seers/Re.</button>
            <button type="button" class="preset-chip" data-seers-sample="10 seers per rupee">10 seers/Re.</button>
            <button type="button" class="preset-chip" data-seers-sample="11 ½ seers/Re.">11 ½ seers/Re.</button>
          </div>
          <div data-region="decoder-seers-output">
            ${L(e.seersExpression)}
          </div>
        </div>

        <div class="decoder-block">
          <h3 style="margin:0 0 0.45rem;font-family:var(--font-serif);font-size:1rem;">
            How Colonial Units Worked (1905–1910)
          </h3>
          <p style="margin:0 0 0.5rem;font-size:0.86rem;color:var(--ink-secondary);">
            <strong>Rupee–Anna–Pie (1 : 16 : 192):</strong> Prior to decimalization in 1957, 1 Rupee divided into 16 Annas, and each Anna into 12 Pies (192 Pies per Rupee). Ledger tables print this as <code>Rs. A-P</code> (for example, <code>Rs. 7-8-0</code> = 7.50 Rupees).
          </p>
          <p style="margin:0 0 0.5rem;font-size:0.86rem;color:var(--ink-secondary);">
            <strong>Inverse Seers per Rupee:</strong> Official retail tables quoted <em>how much grain one Rupee bought</em> rather than price per unit weight. Higher seers per rupee meant cheaper food.
          </p>
          <p style="margin:0;font-size:0.86rem;color:var(--ink-secondary);">
            <strong>80-Tola Government Seer &amp; Maund:</strong> 1 standard Seer = <code>${x} kg</code>, and 1 Maund = 40 Seers = <code>${$} kg</code>.
          </p>
        </div>
      </aside>
    </div>
  `}function F(e){try{const r=le(e),i=R(r);return`
      <div class="decoder-output">
        <div><strong>Decimal Rupees:</strong> ${h(r,4)} Rs.</div>
        <div><strong>Normalized Ledger:</strong> ${c(i.formatted)}</div>
        <div><strong>Total Sub-units:</strong> ${h(r*16,2)} Annas · ${i.totalPies} Pies</div>
      </div>
    `}catch(r){const i=r instanceof Error?r.message:"Invalid currency expression.";return`<div class="decoder-output decoder-error">${c(i)}</div>`}}function L(e){try{const r=_e(e),i=r*x,t=de(r),s=V(r),a=R(s).formatted;return`
      <div class="decoder-output">
        <div><strong>Weight per 1 Rupee:</strong> ${h(r,3)} seers = ${h(i,3)} kg</div>
        <div><strong>Implied Price / kg:</strong> ${h(t,4)} Rs./kg</div>
        <div><strong>1-Maund (${$} kg) Cost:</strong> ${c(a)} (${h(s,2)} Rs.)</div>
      </div>
    `}catch(r){const i=r instanceof Error?r.message:"Invalid seers-per-rupee expression.";return`<div class="decoder-output decoder-error">${c(i)}</div>`}}function Y(e,r,i){const t=Math.max(0,r),s=Math.max(0,i),a=t*e.historical_seers_per_rupee,n=t/e.historical_price_per_kg_rs,l=T(n),_=s/e.modern_price_per_kg_inr,o=K(_),m=T(_),f=V(e.historical_seers_per_rupee),g=e.modern_price_per_kg_inr*$;return{commodity:e,kgPurchasable1908:n,seersPurchasable1908:a,maundsPurchasable1908:l,kgPurchasable2026:_,seersPurchasable2026:o,maundsPurchasable2026:m,pricePerMaund1908Rs:f,pricePerMaund2026Inr:g,ratio2026Over1908:n>0?_/n:0}}function Q(e){const{occupation:r,staple:i,userMonthlySalaryInr:t}=e,s=Math.max(1,t),a=V(i.historical_seers_per_rupee),n=i.modern_price_per_kg_inr*$,l=r.historical_workdays_per_month*r.historical_hours_per_day,_=r.historical_monthly_wage_rs/l,o=a/_,m=o/r.historical_hours_per_day,f=r.modern_workdays_per_month*r.modern_hours_per_day,g=s/f,v=n/g,b=v/r.modern_hours_per_day,d=r.modern_wage_monthly_inr/f,u=n/d,y=u/r.modern_hours_per_day;return{staple:i,maundCost1908Rs:a,maundCost1908Formatted:R(a).formatted,maundCost2026Inr:n,hourlyWage1908Rs:_,hoursForMaund1908:o,daysForMaund1908:m,userHourlyWage2026Inr:g,userHoursForMaund2026:v,userDaysForMaund2026:b,occupationHourlyWage2026Inr:d,occupationHoursForMaund2026:u,occupationDaysForMaund2026:y,historicalWorkdaysPerMonth:r.historical_workdays_per_month,historicalHoursPerDay:r.historical_hours_per_day,modernWorkdaysPerMonth:r.modern_workdays_per_month,modernHoursPerDay:r.modern_hours_per_day}}function X(e){const{expenseInr:r,userReferenceSalaryInr:i,occupation:t,staple:s}=e,a=Math.max(0,r),n=Math.max(1,i),l=a/s.modern_price_per_kg_inr,_=K(l),o=T(l),m=l*s.historical_price_per_kg_rs,f=R(m).formatted,g=t.historical_workdays_per_month*t.historical_hours_per_day,v=t.historical_monthly_wage_rs/g,b=m/v,d=b/t.historical_hours_per_day,u=t.modern_workdays_per_month*t.modern_hours_per_day,y=n/u,w=t.modern_wage_monthly_inr/u,S=a/y,te=S/t.modern_hours_per_day,U=a/w,ne=U/t.modern_hours_per_day;return{expenseInr:a,staple:s,kgToday:l,seersToday:_,maundsToday:o,equivalent1908Rs:m,equivalent1908Formatted:f,hours1908ForEquivalentBasket:b,days1908ForEquivalentBasket:d,hours2026UserForExpense:S,days2026UserForExpense:te,hours2026OccForExpense:U,days2026OccForExpense:ne}}const me={historical_window:"1905-1910",modern_baseline_year:2026,constants:{annas_per_rupee:16,pies_per_anna:12,standard_seer_kg:.9331,seers_per_maund:40,maund_kg:37.324}},he=[{id:"bombay_presidency",name:"Bombay Presidency — Ahmedabad / Bombay",presidency_province:"Bombay Presidency",city_center:"Ahmedabad / Bombay",local_seer_note:"Government standard 80-tola seer (0.9331 kg) in official returns; local Bombay bazaar seer occasionally varied by market.",confidence:"needs_archival_review",source_citation:"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)",page_ref:"Review pending OCR pass"},{id:"bengal_calcutta",name:"Calcutta / Bengal",presidency_province:"Bengal Presidency",city_center:"Calcutta",local_seer_note:"Calcutta bazaar weights aligned with the 80-tola Government seer (0.9331 kg) in Presidency price-current schedules.",confidence:"needs_archival_review",source_citation:"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)",page_ref:"Review pending OCR pass"},{id:"madras_presidency",name:"Madras",presidency_province:"Madras Presidency",city_center:"Madras",local_seer_note:"Madras tables frequently convert local Madras measures/ollocks into standard 80-tola seers (0.9331 kg) for comparability.",confidence:"needs_archival_review",source_citation:"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)",page_ref:"Review pending OCR pass"},{id:"united_provinces",name:"United Provinces — Cawnpore",presidency_province:"United Provinces of Agra and Oudh",city_center:"Cawnpore",local_seer_note:"North Indian market returns standardized to the 80-tola seer (0.9331 kg), though kachcha local seers differed in rural bazaars.",confidence:"needs_archival_review",source_citation:"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)",page_ref:"Review pending OCR pass"},{id:"punjab_lahore",name:"Punjab — Lahore",presidency_province:"Punjab",city_center:"Lahore",local_seer_note:"Punjab district returns normalized to the 80-tola seer (0.9331 kg) in Imperial statistical tables.",confidence:"needs_archival_review",source_citation:"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)",page_ref:"Review pending OCR pass"}],ge=JSON.parse('[{"id":"agricultural_labourer_bombay_presidency","slug":"agricultural_labourer","title":"Agricultural Labourer","region_id":"bombay_presidency","wage_period":"daily","historical_wage_raw":"Rs. 0-4-0 to Rs. 0-5-0 per day","historical_wage_min_rs":0.25,"historical_wage_max_rs":0.3125,"historical_wage_rs":0.28125,"historical_monthly_wage_rs":7.3125,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":14500,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Deccan/Gujarat rural cash wage rates."},{"id":"skilled_mason_carpenter_bombay_presidency","slug":"skilled_mason_carpenter","title":"Skilled Mason / Carpenter","region_id":"bombay_presidency","wage_period":"daily","historical_wage_raw":"Rs. 0-12-0 to Rs. 1-0-0 per day","historical_wage_min_rs":0.75,"historical_wage_max_rs":1,"historical_wage_rs":0.875,"historical_monthly_wage_rs":22.75,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":28000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for urban Presidency artisan day rates."},{"id":"railway_office_clerk_bombay_presidency","slug":"railway_office_clerk","title":"Railway / Office Clerk","region_id":"bombay_presidency","wage_period":"monthly","historical_wage_raw":"Rs. 25-0-0 to Rs. 35-0-0 per month","historical_wage_min_rs":25,"historical_wage_max_rs":35,"historical_wage_rs":30,"historical_monthly_wage_rs":30,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":42000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for salaried junior railway/mercantile clerks."},{"id":"cotton_mill_weaver_bombay_presidency","slug":"cotton_mill_weaver","title":"Cotton Mill Weaver","region_id":"bombay_presidency","wage_period":"monthly","historical_wage_raw":"Rs. 16-0-0 to Rs. 22-0-0 per month","historical_wage_min_rs":16,"historical_wage_max_rs":22,"historical_wage_rs":19,"historical_monthly_wage_rs":19,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":21000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Ahmedabad/Bombay textile mill weavers."},{"id":"blacksmith_fitter_bombay_presidency","slug":"blacksmith_fitter","title":"Blacksmith / Fitter","region_id":"bombay_presidency","wage_period":"monthly","historical_wage_raw":"Rs. 22-0-0 to Rs. 28-0-0 per month","historical_wage_min_rs":22,"historical_wage_max_rs":28,"historical_wage_rs":25,"historical_monthly_wage_rs":25,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":32000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for railway workshop & ironworks fitters."},{"id":"agricultural_labourer_bengal_calcutta","slug":"agricultural_labourer","title":"Agricultural Labourer","region_id":"bengal_calcutta","wage_period":"daily","historical_wage_raw":"Rs. 0-3-6 to Rs. 0-4-6 per day","historical_wage_min_rs":0.21875,"historical_wage_max_rs":0.28125,"historical_wage_rs":0.25,"historical_monthly_wage_rs":6.5,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":13000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Lower Bengal rural day labour."},{"id":"skilled_mason_carpenter_bengal_calcutta","slug":"skilled_mason_carpenter","title":"Skilled Mason / Carpenter","region_id":"bengal_calcutta","wage_period":"daily","historical_wage_raw":"Rs. 0-10-0 to Rs. 0-14-0 per day","historical_wage_min_rs":0.625,"historical_wage_max_rs":0.875,"historical_wage_rs":0.75,"historical_monthly_wage_rs":19.5,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":24000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Calcutta urban construction artisans."},{"id":"railway_office_clerk_bengal_calcutta","slug":"railway_office_clerk","title":"Railway / Office Clerk","region_id":"bengal_calcutta","wage_period":"monthly","historical_wage_raw":"Rs. 22-0-0 to Rs. 32-0-0 per month","historical_wage_min_rs":22,"historical_wage_max_rs":32,"historical_wage_rs":27,"historical_monthly_wage_rs":27,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":38000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Calcutta commercial/railway clerks."},{"id":"cotton_mill_weaver_bengal_calcutta","slug":"cotton_mill_weaver","title":"Cotton Mill Weaver","region_id":"bengal_calcutta","wage_period":"monthly","historical_wage_raw":"Rs. 14-0-0 to Rs. 18-0-0 per month","historical_wage_min_rs":14,"historical_wage_max_rs":18,"historical_wage_rs":16,"historical_monthly_wage_rs":16,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":19000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Hooghly textile/jute-belt mill weavers."},{"id":"blacksmith_fitter_bengal_calcutta","slug":"blacksmith_fitter","title":"Blacksmith / Fitter","region_id":"bengal_calcutta","wage_period":"monthly","historical_wage_raw":"Rs. 20-0-0 to Rs. 26-0-0 per month","historical_wage_min_rs":20,"historical_wage_max_rs":26,"historical_wage_rs":23,"historical_monthly_wage_rs":23,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":29000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Howrah/Calcutta railway workshop fitters."},{"id":"agricultural_labourer_madras_presidency","slug":"agricultural_labourer","title":"Agricultural Labourer","region_id":"madras_presidency","wage_period":"daily","historical_wage_raw":"Rs. 0-3-0 to Rs. 0-4-0 per day","historical_wage_min_rs":0.1875,"historical_wage_max_rs":0.25,"historical_wage_rs":0.21875,"historical_monthly_wage_rs":5.6875,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":14000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Madras Presidency cash day labour."},{"id":"skilled_mason_carpenter_madras_presidency","slug":"skilled_mason_carpenter","title":"Skilled Mason / Carpenter","region_id":"madras_presidency","wage_period":"daily","historical_wage_raw":"Rs. 0-9-0 to Rs. 0-12-0 per day","historical_wage_min_rs":0.5625,"historical_wage_max_rs":0.75,"historical_wage_rs":0.65625,"historical_monthly_wage_rs":17.0625,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":26000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Madras city masons and carpenters."},{"id":"railway_office_clerk_madras_presidency","slug":"railway_office_clerk","title":"Railway / Office Clerk","region_id":"madras_presidency","wage_period":"monthly","historical_wage_raw":"Rs. 20-0-0 to Rs. 30-0-0 per month","historical_wage_min_rs":20,"historical_wage_max_rs":30,"historical_wage_rs":25,"historical_monthly_wage_rs":25,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":39000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Madras clerical establishments."},{"id":"cotton_mill_weaver_madras_presidency","slug":"cotton_mill_weaver","title":"Cotton Mill Weaver","region_id":"madras_presidency","wage_period":"monthly","historical_wage_raw":"Rs. 12-0-0 to Rs. 16-0-0 per month","historical_wage_min_rs":12,"historical_wage_max_rs":16,"historical_wage_rs":14,"historical_monthly_wage_rs":14,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":19500,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Buckingham/Carnatic mill workers."},{"id":"blacksmith_fitter_madras_presidency","slug":"blacksmith_fitter","title":"Blacksmith / Fitter","region_id":"madras_presidency","wage_period":"monthly","historical_wage_raw":"Rs. 18-0-0 to Rs. 24-0-0 per month","historical_wage_min_rs":18,"historical_wage_max_rs":24,"historical_wage_rs":21,"historical_monthly_wage_rs":21,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":30000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Madras railway & foundry fitters."},{"id":"agricultural_labourer_united_provinces","slug":"agricultural_labourer","title":"Agricultural Labourer","region_id":"united_provinces","wage_period":"daily","historical_wage_raw":"Rs. 0-2-6 to Rs. 0-3-6 per day","historical_wage_min_rs":0.15625,"historical_wage_max_rs":0.21875,"historical_wage_rs":0.1875,"historical_monthly_wage_rs":4.875,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":12000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Doab/Cawnpore rural cash wages."},{"id":"skilled_mason_carpenter_united_provinces","slug":"skilled_mason_carpenter","title":"Skilled Mason / Carpenter","region_id":"united_provinces","wage_period":"daily","historical_wage_raw":"Rs. 0-7-0 to Rs. 0-10-0 per day","historical_wage_min_rs":0.4375,"historical_wage_max_rs":0.625,"historical_wage_rs":0.53125,"historical_monthly_wage_rs":13.8125,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":22000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Cawnpore/Lucknow skilled artisans."},{"id":"railway_office_clerk_united_provinces","slug":"railway_office_clerk","title":"Railway / Office Clerk","region_id":"united_provinces","wage_period":"monthly","historical_wage_raw":"Rs. 20-0-0 to Rs. 28-0-0 per month","historical_wage_min_rs":20,"historical_wage_max_rs":28,"historical_wage_rs":24,"historical_monthly_wage_rs":24,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":35000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Cawnpore railway & mercantile clerks."},{"id":"cotton_mill_weaver_united_provinces","slug":"cotton_mill_weaver","title":"Cotton Mill Weaver","region_id":"united_provinces","wage_period":"monthly","historical_wage_raw":"Rs. 11-0-0 to Rs. 15-0-0 per month","historical_wage_min_rs":11,"historical_wage_max_rs":15,"historical_wage_rs":13,"historical_monthly_wage_rs":13,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":17500,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Cawnpore cotton mill weavers."},{"id":"blacksmith_fitter_united_provinces","slug":"blacksmith_fitter","title":"Blacksmith / Fitter","region_id":"united_provinces","wage_period":"monthly","historical_wage_raw":"Rs. 16-0-0 to Rs. 22-0-0 per month","historical_wage_min_rs":16,"historical_wage_max_rs":22,"historical_wage_rs":19,"historical_monthly_wage_rs":19,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":26000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Upper India workshop blacksmiths."},{"id":"agricultural_labourer_punjab_lahore","slug":"agricultural_labourer","title":"Agricultural Labourer","region_id":"punjab_lahore","wage_period":"daily","historical_wage_raw":"Rs. 0-4-0 to Rs. 0-5-6 per day","historical_wage_min_rs":0.25,"historical_wage_max_rs":0.34375,"historical_wage_rs":0.296875,"historical_monthly_wage_rs":7.7188,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":14500,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for central Punjab rural day labourers."},{"id":"skilled_mason_carpenter_punjab_lahore","slug":"skilled_mason_carpenter","title":"Skilled Mason / Carpenter","region_id":"punjab_lahore","wage_period":"daily","historical_wage_raw":"Rs. 0-10-0 to Rs. 0-14-0 per day","historical_wage_min_rs":0.625,"historical_wage_max_rs":0.875,"historical_wage_rs":0.75,"historical_monthly_wage_rs":19.5,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":25000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Lahore city artisans."},{"id":"railway_office_clerk_punjab_lahore","slug":"railway_office_clerk","title":"Railway / Office Clerk","region_id":"punjab_lahore","wage_period":"monthly","historical_wage_raw":"Rs. 22-0-0 to Rs. 32-0-0 per month","historical_wage_min_rs":22,"historical_wage_max_rs":32,"historical_wage_rs":27,"historical_monthly_wage_rs":27,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":38000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for North Western Railway clerks at Lahore."},{"id":"cotton_mill_weaver_punjab_lahore","slug":"cotton_mill_weaver","title":"Cotton Mill Weaver","region_id":"punjab_lahore","wage_period":"monthly","historical_wage_raw":"Rs. 14-0-0 to Rs. 18-0-0 per month","historical_wage_min_rs":14,"historical_wage_max_rs":18,"historical_wage_rs":16,"historical_monthly_wage_rs":16,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":19000,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for Lahore textile & woollen mill weavers."},{"id":"blacksmith_fitter_punjab_lahore","slug":"blacksmith_fitter","title":"Blacksmith / Fitter","region_id":"punjab_lahore","wage_period":"monthly","historical_wage_raw":"Rs. 20-0-0 to Rs. 27-0-0 per month","historical_wage_min_rs":20,"historical_wage_max_rs":27,"historical_wage_rs":23.5,"historical_monthly_wage_rs":23.5,"historical_workdays_per_month":26,"historical_hours_per_day":10,"modern_wage_monthly_inr":29500,"modern_workdays_per_month":22,"modern_hours_per_day":8,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Starter benchmark structure for North Western Railway Mughalpura workshop fitters."}]'),fe=JSON.parse('[{"id":"common_wheat_bombay_presidency","slug":"common_wheat","name":"Common Wheat","category":"staple_grain","region_id":"bombay_presidency","historical_seers_per_rupee_raw":"9 1/2","historical_seers_per_rupee":9.5,"historical_price_per_kg_rs":0.11281,"modern_price_per_kg_inr":44,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"High-grain-price 1907-1908 scarcity window benchmark."},{"id":"common_rice_bombay_presidency","slug":"common_rice","name":"Common Rice","category":"staple_grain","region_id":"bombay_presidency","historical_seers_per_rupee_raw":"8 ½","historical_seers_per_rupee":8.5,"historical_price_per_kg_rs":0.126082,"modern_price_per_kg_inr":56,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Common clean rice benchmark in Bombay Presidency."},{"id":"gram_pulses_bombay_presidency","slug":"gram_pulses","name":"Gram / Pulses","category":"pulse","region_id":"bombay_presidency","historical_seers_per_rupee_raw":"11 ½","historical_seers_per_rupee":11.5,"historical_price_per_kg_rs":0.093191,"modern_price_per_kg_inr":115,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Bengal gram / chana retail benchmark."},{"id":"jowar_millet_bombay_presidency","slug":"jowar_millet","name":"Jowar / Millet","category":"staple_grain","region_id":"bombay_presidency","historical_seers_per_rupee_raw":"13 1/2","historical_seers_per_rupee":13.5,"historical_price_per_kg_rs":0.079385,"modern_price_per_kg_inr":42,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Deccan staple millet benchmark."},{"id":"salt_bombay_presidency","slug":"salt","name":"Salt","category":"salt_condiment","region_id":"bombay_presidency","historical_seers_per_rupee_raw":"18","historical_seers_per_rupee":18,"historical_price_per_kg_rs":0.059539,"modern_price_per_kg_inr":28,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Duty-paid common bazaar salt."},{"id":"gur_raw_sugar_bombay_presidency","slug":"gur_raw_sugar","name":"Gur / Raw Sugar","category":"sweetener_fat","region_id":"bombay_presidency","historical_seers_per_rupee_raw":"5 1/2","historical_seers_per_rupee":5.5,"historical_price_per_kg_rs":0.194854,"modern_price_per_kg_inr":68,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Unrefined cane jaggery / gur."},{"id":"ghee_bombay_presidency","slug":"ghee","name":"Ghee","category":"sweetener_fat","region_id":"bombay_presidency","historical_seers_per_rupee_raw":"1 1/4","historical_seers_per_rupee":1.25,"historical_price_per_kg_rs":0.857357,"modern_price_per_kg_inr":680,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Clarified butter benchmark; higher cost per seer."},{"id":"common_wheat_bengal_calcutta","slug":"common_wheat","name":"Common Wheat","category":"staple_grain","region_id":"bengal_calcutta","historical_seers_per_rupee_raw":"10","historical_seers_per_rupee":10,"historical_price_per_kg_rs":0.10717,"modern_price_per_kg_inr":40,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Calcutta retail wheat benchmark."},{"id":"common_rice_bengal_calcutta","slug":"common_rice","name":"Common Rice","category":"staple_grain","region_id":"bengal_calcutta","historical_seers_per_rupee_raw":"9 1/2","historical_seers_per_rupee":9.5,"historical_price_per_kg_rs":0.11281,"modern_price_per_kg_inr":52,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Primary Bengal dietary staple rice."},{"id":"gram_pulses_bengal_calcutta","slug":"gram_pulses","name":"Gram / Pulses","category":"pulse","region_id":"bengal_calcutta","historical_seers_per_rupee_raw":"12","historical_seers_per_rupee":12,"historical_price_per_kg_rs":0.089308,"modern_price_per_kg_inr":110,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Calcutta gram/pulse retail benchmark."},{"id":"jowar_millet_bengal_calcutta","slug":"jowar_millet","name":"Jowar / Millet","category":"staple_grain","region_id":"bengal_calcutta","historical_seers_per_rupee_raw":"14","historical_seers_per_rupee":14,"historical_price_per_kg_rs":0.07655,"modern_price_per_kg_inr":45,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Coarse millet benchmark."},{"id":"salt_bengal_calcutta","slug":"salt","name":"Salt","category":"salt_condiment","region_id":"bengal_calcutta","historical_seers_per_rupee_raw":"16 ½","historical_seers_per_rupee":16.5,"historical_price_per_kg_rs":0.064951,"modern_price_per_kg_inr":28,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Liverpool/imported & Cheshire-tariff salt in Calcutta."},{"id":"gur_raw_sugar_bengal_calcutta","slug":"gur_raw_sugar","name":"Gur / Raw Sugar","category":"sweetener_fat","region_id":"bengal_calcutta","historical_seers_per_rupee_raw":"6","historical_seers_per_rupee":6,"historical_price_per_kg_rs":0.178616,"modern_price_per_kg_inr":64,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Bengal cane/date gur."},{"id":"ghee_bengal_calcutta","slug":"ghee","name":"Ghee","category":"sweetener_fat","region_id":"bengal_calcutta","historical_seers_per_rupee_raw":"1 1/3","historical_seers_per_rupee":1.333333,"historical_price_per_kg_rs":0.803773,"modern_price_per_kg_inr":660,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Calcutta clarified butter benchmark."},{"id":"common_wheat_madras_presidency","slug":"common_wheat","name":"Common Wheat","category":"staple_grain","region_id":"madras_presidency","historical_seers_per_rupee_raw":"8 1/2","historical_seers_per_rupee":8.5,"historical_price_per_kg_rs":0.126082,"modern_price_per_kg_inr":48,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Madras retail wheat benchmark."},{"id":"common_rice_madras_presidency","slug":"common_rice","name":"Common Rice","category":"staple_grain","region_id":"madras_presidency","historical_seers_per_rupee_raw":"9","historical_seers_per_rupee":9,"historical_price_per_kg_rs":0.119077,"modern_price_per_kg_inr":55,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Primary Madras Presidency rice staple."},{"id":"gram_pulses_madras_presidency","slug":"gram_pulses","name":"Gram / Pulses","category":"pulse","region_id":"madras_presidency","historical_seers_per_rupee_raw":"11","historical_seers_per_rupee":11,"historical_price_per_kg_rs":0.097427,"modern_price_per_kg_inr":118,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Bengal gram / pulse retail rate."},{"id":"jowar_millet_madras_presidency","slug":"jowar_millet","name":"Jowar / Millet","category":"staple_grain","region_id":"madras_presidency","historical_seers_per_rupee_raw":"14 ½","historical_seers_per_rupee":14.5,"historical_price_per_kg_rs":0.07391,"modern_price_per_kg_inr":44,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Cholam / jowar staple benchmark."},{"id":"salt_madras_presidency","slug":"salt","name":"Salt","category":"salt_condiment","region_id":"madras_presidency","historical_seers_per_rupee_raw":"19","historical_seers_per_rupee":19,"historical_price_per_kg_rs":0.056405,"modern_price_per_kg_inr":26,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Madras coastal salt benchmark."},{"id":"gur_raw_sugar_madras_presidency","slug":"gur_raw_sugar","name":"Gur / Raw Sugar","category":"sweetener_fat","region_id":"madras_presidency","historical_seers_per_rupee_raw":"6 1/2","historical_seers_per_rupee":6.5,"historical_price_per_kg_rs":0.164876,"modern_price_per_kg_inr":65,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Jaggery / raw cane sugar."},{"id":"ghee_madras_presidency","slug":"ghee","name":"Ghee","category":"sweetener_fat","region_id":"madras_presidency","historical_seers_per_rupee_raw":"1 1/3","historical_seers_per_rupee":1.333333,"historical_price_per_kg_rs":0.803773,"modern_price_per_kg_inr":670,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Madras clarified butter benchmark."},{"id":"common_wheat_united_provinces","slug":"common_wheat","name":"Common Wheat","category":"staple_grain","region_id":"united_provinces","historical_seers_per_rupee_raw":"11 ½","historical_seers_per_rupee":11.5,"historical_price_per_kg_rs":0.093191,"modern_price_per_kg_inr":36,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Cawnpore/Doab wheat benchmark during 1907-1909."},{"id":"common_rice_united_provinces","slug":"common_rice","name":"Common Rice","category":"staple_grain","region_id":"united_provinces","historical_seers_per_rupee_raw":"9 1/2","historical_seers_per_rupee":9.5,"historical_price_per_kg_rs":0.11281,"modern_price_per_kg_inr":48,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Common UP bazaar rice."},{"id":"gram_pulses_united_provinces","slug":"gram_pulses","name":"Gram / Pulses","category":"pulse","region_id":"united_provinces","historical_seers_per_rupee_raw":"13 1/2","historical_seers_per_rupee":13.5,"historical_price_per_kg_rs":0.079385,"modern_price_per_kg_inr":105,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Gram / chana benchmark."},{"id":"jowar_millet_united_provinces","slug":"jowar_millet","name":"Jowar / Millet","category":"staple_grain","region_id":"united_provinces","historical_seers_per_rupee_raw":"15 1/2","historical_seers_per_rupee":15.5,"historical_price_per_kg_rs":0.069142,"modern_price_per_kg_inr":38,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Coarse millet benchmark in Upper India."},{"id":"salt_united_provinces","slug":"salt","name":"Salt","category":"salt_condiment","region_id":"united_provinces","historical_seers_per_rupee_raw":"17","historical_seers_per_rupee":17,"historical_price_per_kg_rs":0.063041,"modern_price_per_kg_inr":26,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Sambhar / Northern India salt."},{"id":"gur_raw_sugar_united_provinces","slug":"gur_raw_sugar","name":"Gur / Raw Sugar","category":"sweetener_fat","region_id":"united_provinces","historical_seers_per_rupee_raw":"7","historical_seers_per_rupee":7,"historical_price_per_kg_rs":0.153099,"modern_price_per_kg_inr":58,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Rohilkhand/Doab gur benchmark."},{"id":"ghee_united_provinces","slug":"ghee","name":"Ghee","category":"sweetener_fat","region_id":"united_provinces","historical_seers_per_rupee_raw":"1 1/2","historical_seers_per_rupee":1.5,"historical_price_per_kg_rs":0.714464,"modern_price_per_kg_inr":630,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Cawnpore ghee benchmark."},{"id":"common_wheat_punjab_lahore","slug":"common_wheat","name":"Common Wheat","category":"staple_grain","region_id":"punjab_lahore","historical_seers_per_rupee_raw":"12 ½","historical_seers_per_rupee":12.5,"historical_price_per_kg_rs":0.085736,"modern_price_per_kg_inr":35,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Primary Punjab wheat surplus-belt benchmark."},{"id":"common_rice_punjab_lahore","slug":"common_rice","name":"Common Rice","category":"staple_grain","region_id":"punjab_lahore","historical_seers_per_rupee_raw":"9","historical_seers_per_rupee":9,"historical_price_per_kg_rs":0.119077,"modern_price_per_kg_inr":52,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Lahore common rice benchmark."},{"id":"gram_pulses_punjab_lahore","slug":"gram_pulses","name":"Gram / Pulses","category":"pulse","region_id":"punjab_lahore","historical_seers_per_rupee_raw":"14 ½","historical_seers_per_rupee":14.5,"historical_price_per_kg_rs":0.07391,"modern_price_per_kg_inr":104,"is_staple_basket_member":true,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Lahore gram/pulse benchmark."},{"id":"jowar_millet_punjab_lahore","slug":"jowar_millet","name":"Jowar / Millet","category":"staple_grain","region_id":"punjab_lahore","historical_seers_per_rupee_raw":"16","historical_seers_per_rupee":16,"historical_price_per_kg_rs":0.066981,"modern_price_per_kg_inr":38,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Coarse millet benchmark."},{"id":"salt_punjab_lahore","slug":"salt","name":"Salt","category":"salt_condiment","region_id":"punjab_lahore","historical_seers_per_rupee_raw":"22","historical_seers_per_rupee":22,"historical_price_per_kg_rs":0.048713,"modern_price_per_kg_inr":25,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Khewra rock salt near source in Punjab."},{"id":"gur_raw_sugar_punjab_lahore","slug":"gur_raw_sugar","name":"Gur / Raw Sugar","category":"sweetener_fat","region_id":"punjab_lahore","historical_seers_per_rupee_raw":"6 1/2","historical_seers_per_rupee":6.5,"historical_price_per_kg_rs":0.164876,"modern_price_per_kg_inr":60,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Punjab raw cane gur."},{"id":"ghee_punjab_lahore","slug":"ghee","name":"Ghee","category":"sweetener_fat","region_id":"punjab_lahore","historical_seers_per_rupee_raw":"1 1/2","historical_seers_per_rupee":1.5,"historical_price_per_kg_rs":0.714464,"modern_price_per_kg_inr":640,"is_staple_basket_member":false,"confidence":"needs_archival_review","source_citation":"Prices and Wages in India (26th Issue, 1909); Imperial Gazetteer of India, Vol. III (1907-1909)","page_ref":"Pending OCR verification","notes":"Lahore clarified butter benchmark."}]'),ye={meta:me,regions:he,occupations:ge,commodities:fe},P=ye,Z=[25e3,6e4,15e4],ee=[500,2500,1e4];function ve(){return{mode:"salary",salaryInr:6e4,expenseInr:2500,regionId:P.regions[0].id,occupationSlug:"skilled_mason_carpenter",stapleSlug:"common_wheat",decoderOpen:!1,currencyExpression:"7 Rs. 8 Annas",seersExpression:"14.5 seers per rupee"}}function D(e){return P.regions.find(r=>r.id===e.regionId)??P.regions[0]}function B(e){return P.occupations.filter(r=>r.region_id===e)}function H(e){const r=B(e.regionId);return r.find(i=>i.slug===e.occupationSlug)??r[0]??P.occupations[0]}function A(e){return P.commodities.filter(r=>r.region_id===e)}function j(e){const r=A(e.regionId);return r.find(i=>i.slug===e.stapleSlug)??r.find(i=>i.is_staple_basket_member)??r[0]??P.commodities[0]}function we(e){const r=e.mode==="salary",i=r?Z:ee,t=r?e.salaryInr:e.expenseInr,s=P.regions.map(o=>`<option value="${c(o.id)}" ${o.id===e.regionId?"selected":""}>${c(o.name)}</option>`).join(""),n=B(e.regionId).map(o=>`<option value="${c(o.slug)}" ${o.slug===e.occupationSlug?"selected":""}>${c(o.title)}</option>`).join(""),_=A(e.regionId).map(o=>`<option value="${c(o.slug)}" ${o.slug===e.stapleSlug?"selected":""}>${c(o.name)}</option>`).join("");return`
    <section class="ledger-section" aria-labelledby="translator-heading">
      <div class="section-header">
        <div>
          <span class="section-kicker">Section I · Purchasing-Power Ledger</span>
          <h2 class="section-title" id="translator-heading">Hero Salary &amp; Expense Translator</h2>
        </div>
        <span class="provenance-badge" title="Starter rows carry explicit review tags until final OCR audit">
          Status: needs_archival_review
        </span>
      </div>

      <div class="mode-toggle" role="group" aria-label="Comparison mode">
        <button
          type="button"
          class="mode-tab"
          data-mode="salary"
          aria-pressed="${r?"true":"false"}"
        >
          Compare My Monthly Salary
        </button>
        <button
          type="button"
          class="mode-tab"
          data-mode="expense"
          aria-pressed="${r?"false":"true"}"
        >
          Compare an Everyday Expense
        </button>
      </div>

      <div class="controls-grid">
        <div class="field-group">
          <label class="field-label" for="amount-input" id="amount-input-label">
            ${r?"Monthly Salary (2026 INR)":"Everyday Expense (2026 INR)"}
          </label>
          <input
            id="amount-input"
            class="field-input tabular"
            type="number"
            min="1"
            step="100"
            value="${t}"
          />
          <div class="presets-row" id="presets-row">
            ${re(i,t)}
          </div>
        </div>

        <div class="field-group">
          <label class="field-label" for="region-select">Region / City</label>
          <select id="region-select" class="field-select">
            ${s}
          </select>
        </div>

        <div class="field-group">
          <label class="field-label" for="occupation-select">1908 Benchmark Occupation</label>
          <select id="occupation-select" class="field-select">
            ${n}
          </select>
        </div>

        <div class="field-group">
          <label class="field-label" for="staple-select">Reference Staple</label>
          <select id="staple-select" class="field-select">
            ${_}
          </select>
        </div>
      </div>

      <div data-region="translator-results">
        ${ae(e)}
      </div>
    </section>
  `}function re(e,r){return e.map(i=>`
        <button
          type="button"
          class="preset-chip"
          data-preset-value="${i}"
          aria-pressed="${r===i?"true":"false"}"
        >
          ${I(i)}
        </button>
      `).join("")}function ae(e){const r=D(e),i=H(e),t=j(e),s=A(e.regionId),a=R(i.historical_monthly_wage_rs),n=Y(t,i.historical_monthly_wage_rs,e.salaryInr),l=X({expenseInr:e.expenseInr,userReferenceSalaryInr:e.salaryInr,occupation:i,staple:t}),_=e.mode==="salary",o=_?`
      <article class="era-card era-card--1908">
        <div class="era-card-header">
          <span class="era-tag era-tag--1908">1908 Archival Record · ${c(r.city_center)}</span>
          <span class="provenance-badge">${c(i.confidence)}</span>
        </div>
        <div class="hero-figure">${c(a.formatted)} / month</div>
        <div class="hero-subline">
          ${c(i.title)} · Raw rate: <span class="tabular">${c(i.historical_wage_raw)}</span>
          (${h(i.historical_monthly_wage_rs,2)} decimal Rs./mo)
        </div>
        <div class="metric-strip">
          <div>
            <span class="metric-label">${c(t.name)} Rate</span>
            <span class="metric-val">${c(t.historical_seers_per_rupee_raw)} seers/Re.</span>
          </div>
          <div>
            <span class="metric-label">Derived Price / kg</span>
            <span class="metric-val">${h(t.historical_price_per_kg_rs,4)} Rs./kg</span>
          </div>
          <div>
            <span class="metric-label">Monthly Staple Basket</span>
            <span class="metric-val">${h(n.kgPurchasable1908,1)} kg (${h(n.maundsPurchasable1908,2)} md)</span>
          </div>
          <div>
            <span class="metric-label">1908 Work Schedule</span>
            <span class="metric-val">${i.historical_workdays_per_month}d × ${i.historical_hours_per_day}h</span>
          </div>
        </div>
      </article>
    `:`
      <article class="era-card era-card--1908">
        <div class="era-card-header">
          <span class="era-tag era-tag--1908">1908 Equivalent Basket · ${c(r.city_center)}</span>
          <span class="provenance-badge">${c(t.confidence)}</span>
        </div>
        <div class="hero-figure">${c(l.equivalent1908Formatted)}</div>
        <div class="hero-subline">
          1908 cost for <span class="tabular">${h(l.kgToday,2)} kg</span> of ${c(t.name)}
          (${h(l.equivalent1908Rs,2)} decimal Rs.)
        </div>
        <div class="metric-strip">
          <div>
            <span class="metric-label">1908 Trade Wage</span>
            <span class="metric-val">${c(i.historical_wage_raw)}</span>
          </div>
          <div>
            <span class="metric-label">1908 Work Required</span>
            <span class="metric-val">${h(l.days1908ForEquivalentBasket,2)} days (${h(l.hours1908ForEquivalentBasket,1)}h)</span>
          </div>
          <div>
            <span class="metric-label">Archival Grain Rate</span>
            <span class="metric-val">${c(t.historical_seers_per_rupee_raw)} seers/Re.</span>
          </div>
          <div>
            <span class="metric-label">Physical Weight</span>
            <span class="metric-val">${h(l.seersToday,1)} seers</span>
          </div>
        </div>
      </article>
    `,m=_?`
      <article class="era-card era-card--2026">
        <div class="era-card-header">
          <span class="era-tag era-tag--2026">2026 Modern Benchmark · ${c(r.city_center)}</span>
          <span class="tabular" style="font-size:0.75rem;color:var(--ink-secondary)">Today's INR</span>
        </div>
        <div class="hero-figure">${I(e.salaryInr)} / month</div>
        <div class="hero-subline">
          Same trade (${c(i.title)}) benchmark today: <span class="tabular">${I(i.modern_wage_monthly_inr)}/mo</span>
        </div>
        <div class="metric-strip">
          <div>
            <span class="metric-label">${c(t.name)} Retail Price</span>
            <span class="metric-val">${I(t.modern_price_per_kg_inr)} / kg</span>
          </div>
          <div>
            <span class="metric-label">1 Maund (37.324 kg) Cost</span>
            <span class="metric-val">${I(n.pricePerMaund2026Inr)}</span>
          </div>
          <div>
            <span class="metric-label">Your Monthly Staple Basket</span>
            <span class="metric-val">${h(n.kgPurchasable2026,1)} kg (${h(n.maundsPurchasable2026,2)} md)</span>
          </div>
          <div>
            <span class="metric-label">Purchasing Ratio (vs. 1908 Trade)</span>
            <span class="metric-val">${h(n.ratio2026Over1908,2)}× weight</span>
          </div>
        </div>
      </article>
    `:`
      <article class="era-card era-card--2026">
        <div class="era-card-header">
          <span class="era-tag era-tag--2026">2026 Everyday Outlay · ${c(r.city_center)}</span>
          <span class="tabular" style="font-size:0.75rem;color:var(--ink-secondary)">Today's INR</span>
        </div>
        <div class="hero-figure">${I(e.expenseInr)}</div>
        <div class="hero-subline">
          Buys <span class="tabular">${h(l.kgToday,2)} kg</span>
          (${h(T(l.kgToday),2)} maunds) of ${c(t.name)} at ${I(t.modern_price_per_kg_inr)}/kg
        </div>
        <div class="metric-strip">
          <div>
            <span class="metric-label">2026 Trade Work Needed</span>
            <span class="metric-val">${h(l.days2026OccForExpense,2)} days (${h(l.hours2026OccForExpense,1)}h)</span>
          </div>
          <div>
            <span class="metric-label">At Reference Salary (${I(e.salaryInr)})</span>
            <span class="metric-val">${h(l.days2026UserForExpense,2)} days (${h(l.hours2026UserForExpense,1)}h)</span>
          </div>
          <div>
            <span class="metric-label">2026 Same Trade Benchmark</span>
            <span class="metric-val">${I(i.modern_wage_monthly_inr)} / mo</span>
          </div>
          <div>
            <span class="metric-label">2026 Work Schedule</span>
            <span class="metric-val">${i.modern_workdays_per_month}d × ${i.modern_hours_per_day}h</span>
          </div>
        </div>
      </article>
    `,f=s.map(g=>{const v=Y(g,i.historical_monthly_wage_rs,e.salaryInr),b=g.slug===t.slug,d=R(e.expenseInr/g.modern_price_per_kg_inr*g.historical_price_per_kg_rs).formatted;return`
        <tr class="${b?"is-active-staple":""}">
          <td>
            <strong>${c(g.name)}</strong>
            ${g.is_staple_basket_member?'<span style="font-size:0.72rem;color:var(--accent-crimson);margin-left:0.35rem;">[Staple]</span>':""}
          </td>
          <td class="num-col">${c(g.historical_seers_per_rupee_raw)}</td>
          <td class="num-col">${h(g.historical_price_per_kg_rs,4)} Rs.</td>
          <td class="num-col">${I(g.modern_price_per_kg_inr)}</td>
          ${_?`
            <td class="num-col">${h(v.kgPurchasable1908,1)} kg</td>
            <td class="num-col">${h(v.kgPurchasable2026,1)} kg</td>
          `:`
            <td class="num-col">${h(e.expenseInr/g.modern_price_per_kg_inr,2)} kg</td>
            <td class="num-col">${c(d)}</td>
          `}
        </tr>
      `}).join("");return`
    <div class="comparison-grid">
      ${o}
      ${m}
    </div>

    <div class="table-scroll">
      <table class="ledger-table">
        <thead>
          <tr>
            <th>Commodity (${c(r.city_center)})</th>
            <th class="num-col">1908 Seers / Re.</th>
            <th class="num-col">1908 Rs. / kg</th>
            <th class="num-col">2026 INR / kg</th>
            ${_?`
              <th class="num-col">1908 Trade Monthly</th>
              <th class="num-col">2026 Salary Monthly</th>
            `:`
              <th class="num-col">2026 Qty for ${I(e.expenseInr)}</th>
              <th class="num-col">1908 Equivalent Outlay</th>
            `}
          </tr>
        </thead>
        <tbody>
          ${f}
        </tbody>
      </table>
    </div>
  `}function Ie(e){return`
    <section class="ledger-section" aria-labelledby="effort-heading">
      <div class="section-header">
        <div>
          <span class="section-kicker">Section II · Labor-Time Anchor</span>
          <h2 class="section-title" id="effort-heading">"Days of Labor" Effort Meter</h2>
        </div>
        <p class="section-subtitle">
          Working time required to earn <strong>1 Maund (40 Seers = ${$} kg)</strong> of your selected staple
        </p>
      </div>
      <div data-region="labor-effort">
        ${ie(e)}
      </div>
    </section>
  `}function ie(e){const r=D(e),i=H(e),t=j(e),s=Q({occupation:i,staple:t,userMonthlySalaryInr:e.salaryInr}),a=Math.max(s.daysForMaund1908,s.userDaysForMaund2026,s.occupationDaysForMaund2026,.1),n=l=>Math.min(100,Math.max(2,l/a*100)).toFixed(1);return`
    <p style="margin:0 0 1rem;font-size:0.92rem;color:var(--ink-secondary);">
      In <strong>${c(r.city_center)}</strong>, 1 Maund (${$} kg) of
      <strong>${c(t.name)}</strong> cost
      <span class="tabular">${c(s.maundCost1908Formatted)}</span>
      (${s.maundCost1908Rs.toFixed(2)} Rs.) in 1908 versus
      <span class="tabular">${I(s.maundCost2026Inr)}</span> in 2026.
    </p>

    <div class="effort-bars">
      <div class="effort-row">
        <div class="effort-row-head">
          <span><strong>1908 · ${c(i.title)}</strong> (${c(i.historical_wage_raw)})</span>
          <span class="tabular"><strong>${k(s.daysForMaund1908,s.historicalHoursPerDay)}</strong></span>
        </div>
        <div class="effort-track" role="progressbar" aria-label="1908 occupation days of labor" aria-valuenow="${s.daysForMaund1908.toFixed(2)}" aria-valuemin="0" aria-valuemax="${a.toFixed(2)}">
          <div class="effort-fill effort-fill--1908" style="width:${n(s.daysForMaund1908)}%"></div>
        </div>
      </div>

      <div class="effort-row">
        <div class="effort-row-head">
          <span><strong>2026 · Same Occupation Benchmark</strong> (${I(i.modern_wage_monthly_inr)}/mo)</span>
          <span class="tabular"><strong>${k(s.occupationDaysForMaund2026,s.modernHoursPerDay)}</strong></span>
        </div>
        <div class="effort-track" role="progressbar" aria-label="2026 occupation days of labor" aria-valuenow="${s.occupationDaysForMaund2026.toFixed(2)}" aria-valuemin="0" aria-valuemax="${a.toFixed(2)}">
          <div class="effort-fill effort-fill--2026-occ" style="width:${n(s.occupationDaysForMaund2026)}%"></div>
        </div>
      </div>

      <div class="effort-row">
        <div class="effort-row-head">
          <span><strong>2026 · Your Reference Salary</strong> (${I(e.salaryInr)}/mo)</span>
          <span class="tabular"><strong>${k(s.userDaysForMaund2026,s.modernHoursPerDay)}</strong></span>
        </div>
        <div class="effort-track" role="progressbar" aria-label="2026 user salary days of labor" aria-valuenow="${s.userDaysForMaund2026.toFixed(2)}" aria-valuemin="0" aria-valuemax="${a.toFixed(2)}">
          <div class="effort-fill effort-fill--2026-user" style="width:${n(s.userDaysForMaund2026)}%"></div>
        </div>
      </div>
    </div>

    <div class="assumptions-bar">
      <span><strong>1908 Assumption:</strong> ${s.historicalWorkdaysPerMonth} workdays/month · ${s.historicalHoursPerDay} hrs/day (${s.historicalWorkdaysPerMonth*s.historicalHoursPerDay} hrs/mo)</span>
      <span><strong>2026 Assumption:</strong> ${s.modernWorkdaysPerMonth} workdays/month · ${s.modernHoursPerDay} hrs/day (${s.modernWorkdaysPerMonth*s.modernHoursPerDay} hrs/mo)</span>
    </div>
  `}function be(){const{historical_window:e,modern_baseline_year:r,constants:i}=P.meta;return`
    <header class="masthead">
      <div class="masthead-top">
        <span class="masthead-edition">
          Archival Statistical Ledger · Window ${c(e)} vs. ${r}
        </span>
        <button
          type="button"
          class="btn"
          id="open-decoder-btn"
          aria-haspopup="dialog"
          aria-controls="decoder-drawer"
        >
          Colonial Unit &amp; Coinage Decoder
        </button>
      </div>
      <h1 class="masthead-title">What Your Salary Bought in 1908</h1>
      <p class="masthead-subtitle">
        The 1908 vs. Today Cost-of-Living &amp; Wage Time-Capsule
      </p>
      <div class="masthead-facts">
        <span>1 Rupee = ${i.annas_per_rupee} Annas = ${i.annas_per_rupee*i.pies_per_anna} Pies</span>
        <span>1 Standard Seer = ${i.standard_seer_kg} kg</span>
        <span>1 Maund = ${i.seers_per_maund} Seers (${i.maund_kg} kg)</span>
        <span>Inverse Pricing: Higher Seers/Re. = Cheaper Grain</span>
      </div>
    </header>
  `}function ke(){return`
    <section class="ledger-section" aria-labelledby="methodology-heading">
      <details class="methodology-details">
        <summary id="methodology-heading">
          Methodology, Primary Archival Sources &amp; Historical Caveats
        </summary>
        <div class="methodology-grid">
          <article class="caveat-card">
            <h3>Primary Archival Citations</h3>
            <p>
              All records are structured for direct ingestion from <em>Prices and Wages in India</em> (26th Issue, Office of the Director-General of Commercial Intelligence, 1909) and <em>The Imperial Gazetteer of India</em>, Vol. III (1907–1909). Starter rows carry an explicit <code>needs_archival_review</code> tag until verified against final Internet Archive OCR scans.
            </p>
          </article>

          <article class="caveat-card">
            <h3>Bazaar Seer vs. 80-Tola Government Seer</h3>
            <p>
              Official statistical tables normalize retail grain quantities to the 80-tola Government seer (<code>0.9331 kg</code>, 40 seers = <code>37.324 kg</code> maund). Local <em>kachcha</em> or bazaar seers in provincial towns often differed from the 80-tola standard, so regional comparisons carry local weight notes.
            </p>
          </article>

          <article class="caveat-card">
            <h3>Post-1899 Rupee Stabilization &amp; 1907–1908 Prices</h3>
            <p>
              By 1905–1910, the Indian Silver Rupee operated on a gold-exchange standard pegged near 1 shilling 4 pence (<code>15 Rs. = £1</code>). Simultaneously, poor monsoons in 1907–1908 pushed retail grain prices sharply higher (fewer seers per rupee) in parts of Northern and Western India.
            </p>
          </article>

          <article class="caveat-card">
            <h3>Why Labor-Time Baskets Beat Inflation Multipliers</h3>
            <p>
              Applying a single 118-year CPI multiplier distorts structural shifts in housing, healthcare, transport, and grain productivity. Measuring how many working hours and days a trade required to earn <strong>1 Maund (37.324 kg)</strong> of staple food anchors purchasing power in physical human effort—while surfacing explicit <code>10 hrs/day</code> vs. <code>8 hrs/day</code> schedule assumptions.
            </p>
          </article>
        </div>
      </details>
    </section>
  `}function z(e){const r=D(e),i=H(e),t=j(e),s=Q({occupation:i,staple:t,userMonthlySalaryInr:e.salaryInr}),a=X({expenseInr:e.expenseInr,userReferenceSalaryInr:e.salaryInr,occupation:i,staple:t});return{mode:e.mode,region:r,occupationTitle:i.title,historicalWageRaw:i.historical_wage_raw,historicalMonthlyRs:i.historical_monthly_wage_rs,modernSalaryInr:e.salaryInr,expenseInr:e.expenseInr,effort:s,expense:a,citation:i.source_citation}}function Re(e){return`
    <section class="ledger-section" aria-labelledby="receipt-heading">
      <div class="section-header">
        <div>
          <span class="section-kicker">Section III · Archival Artifact</span>
          <h2 class="section-title" id="receipt-heading">Shareable "Time-Capsule Receipt" Generator</h2>
        </div>
        <p class="section-subtitle">
          100% client-side 2x Retina PNG export &amp; plain-text ledger summary
        </p>
      </div>
      <div class="receipt-layout">
        <div data-region="receipt-preview">
          ${se(e)}
        </div>
        <div class="receipt-actions">
          <p style="margin:0;font-size:0.9rem;color:var(--ink-secondary);">
            Generate a museum-grade receipt summarizing your active 1908 vs. 2026 comparison. Rendering happens locally inside an offscreen HTML5 <code>&lt;canvas&gt;</code> with zero server calls.
          </p>
          <button type="button" class="btn btn-crimson" id="download-receipt-btn">
            Download Receipt PNG (2x)
          </button>
          <button type="button" class="btn" id="copy-receipt-btn">
            Copy Summary Text
          </button>
          <div id="receipt-toast" class="toast-banner" role="status" aria-live="polite"></div>
        </div>
      </div>
    </section>
  `}function se(e){const r=z(e),i=R(r.historicalMonthlyRs).formatted;return`
    <article class="receipt-card" aria-label="Time-Capsule Receipt Preview">
      <div style="font-size:0.72rem;letter-spacing:0.08em;color:var(--accent-crimson);font-weight:700;">
        TIME-CAPSULE RECEIPT · 1905–1910 VS. 2026
      </div>
      <h3 class="receipt-title">What Your Salary Bought in 1908</h3>
      <div class="receipt-rule-double"></div>

      <div class="receipt-kv">
        <span>Region</span>
        <strong>${c(r.region.name)}</strong>
      </div>
      <div class="receipt-kv">
        <span>Era Window</span>
        <strong>1905–1910 vs. 2026</strong>
      </div>
      <div class="receipt-kv">
        <span>1908 Occupation</span>
        <strong>${c(r.occupationTitle)} (${c(i)}/mo)</strong>
      </div>
      ${r.mode==="salary"?`
        <div class="receipt-kv">
          <span>Your 2026 Salary</span>
          <strong>${I(r.modernSalaryInr)} / month</strong>
        </div>
      `:`
        <div class="receipt-kv">
          <span>2026 Expense</span>
          <strong>${I(r.expenseInr)} (${h(r.expense.kgToday,1)} kg ${c(r.effort.staple.name)})</strong>
        </div>
        <div class="receipt-kv">
          <span>1908 Equivalent</span>
          <strong>${c(r.expense.equivalent1908Formatted)}</strong>
        </div>
      `}
      <div class="receipt-kv">
        <span>Staple (${c(r.effort.staple.name)})</span>
        <strong>${c(r.effort.staple.historical_seers_per_rupee_raw)} seers/Re. (${h(r.effort.staple.historical_price_per_kg_rs,4)} Rs/kg)</strong>
      </div>
      <div class="receipt-kv">
        <span>1-Maund Labor (1908)</span>
        <strong>${k(r.effort.daysForMaund1908,r.effort.historicalHoursPerDay)}</strong>
      </div>
      <div class="receipt-kv">
        <span>1-Maund Labor (2026)</span>
        <strong>${k(r.effort.userDaysForMaund2026,r.effort.modernHoursPerDay)}</strong>
      </div>

      <p class="receipt-citation">
        Citation: ${c(r.citation)} · Provenance: needs_archival_review
      </p>
    </article>
  `}function Pe(e){const{mode:r,region:i,occupationTitle:t,historicalWageRaw:s,historicalMonthlyRs:a,modernSalaryInr:n,expenseInr:l,effort:_,expense:o,citation:m}=e,f=["WHAT YOUR SALARY BOUGHT IN 1908","The 1908 vs. Today Cost-of-Living & Wage Time-Capsule","--------------------------------------------------",`Region: ${i.name}`,"Era: 1905–1910 vs. 2026",`Occupation (1908): ${t} (${s}; ${R(a).formatted}/mo)`];return r==="salary"?f.push(`Your 2026 Monthly Salary: ${I(n)}/mo`):f.push(`Everyday 2026 Expense: ${I(l)} (${o.kgToday.toFixed(1)} kg of ${_.staple.name} ≈ ${o.equivalent1908Formatted} in 1908)`),f.push(`Staple Rate (${_.staple.name}): ${_.staple.historical_seers_per_rupee_raw} seers/Re. (${_.staple.historical_price_per_kg_rs.toFixed(4)} Rs/kg) vs. ${I(_.staple.modern_price_per_kg_inr)}/kg today`,`1-Maund (37.324 kg) Labor Effort (1908): ${k(_.daysForMaund1908,_.historicalHoursPerDay)} @ ${_.historicalHoursPerDay}h/day`,`1-Maund (37.324 kg) Labor Effort (2026): ${k(_.userDaysForMaund2026,_.modernHoursPerDay)} @ ${_.modernHoursPerDay}h/day`,`Provenance: ${m} [needs_archival_review]`),f.join(`
`)}function $e(e,r,i){const t=r.split(/\s+/),s=[];let a="";for(const n of t){const l=a?`${a} ${n}`:n;e.measureText(l).width<=i&&a||e.measureText(l).width<=i?a=l:(a&&s.push(a),a=n)}return a&&s.push(a),s}async function Ce(e){const s=document.createElement("canvas");s.width=640*2,s.height=820*2;const a=s.getContext("2d");if(!a)throw new Error("Canvas 2D context is unavailable.");a.scale(2,2),a.fillStyle="#f6f0e4",a.fillRect(0,0,640,820);const n=26,l=640-n*2,_=820-n*2;a.fillStyle="#fffcf5",a.fillRect(n,n,l,_),a.strokeStyle="#1a1713",a.lineWidth=2,a.strokeRect(n,n,l,_),a.fillStyle="#8b2b1d",a.fillRect(n,n,l,7);let o=n+38;const m=n+26,f=640-n-26,g=f-m;a.fillStyle="#8b2b1d",a.font='700 12px "Cascadia Mono", Consolas, monospace',a.fillText("ARCHIVAL TIME-CAPSULE RECEIPT · 1905–1910 VS. 2026",m,o),o+=28,a.fillStyle="#1a1713",a.font='700 25px Georgia, "Times New Roman", serif',a.fillText("What Your Salary Bought in 1908",m,o),o+=20,a.fillStyle="#4e453b",a.font='italic 14px Georgia, "Times New Roman", serif',a.fillText("The 1908 vs. Today Cost-of-Living & Wage Time-Capsule",m,o),o+=18,a.strokeStyle="#1a1713",a.lineWidth=2,a.beginPath(),a.moveTo(m,o),a.lineTo(f,o),a.stroke(),o+=5,a.lineWidth=1,a.beginPath(),a.moveTo(m,o),a.lineTo(f,o),a.stroke();const v=(d,u,y=!1)=>{o+=26,a.fillStyle="#574e44",a.font='600 12px "Cascadia Mono", Consolas, monospace',a.fillText(d,m,o),a.fillStyle=y?"#8b2b1d":"#1a1713",a.font='700 13px "Cascadia Mono", Consolas, monospace';const w=a.measureText(u).width;w>g*.62?(o+=18,a.fillText(u,m,o)):a.fillText(u,f-w,o),o+=11,a.strokeStyle="rgba(26, 23, 19, 0.16)",a.lineWidth=1,a.setLineDash([4,4]),a.beginPath(),a.moveTo(m,o),a.lineTo(f,o),a.stroke(),a.setLineDash([])};return o+=10,v("REGION / PRESIDENCY",e.region.name),v("ERA WINDOW","1905–1910 vs. 2026"),v("1908 BENCHMARK OCCUPATION",e.occupationTitle),v("1908 WAGE (MONTHLY EQUIV.)",`${R(e.historicalMonthlyRs).formatted} (${e.historicalMonthlyRs.toFixed(2)} Rs.)`),e.mode==="salary"?v("YOUR 2026 MONTHLY SALARY",`${I(e.modernSalaryInr)} / month`,!0):(v("2026 EXPENSE ANALYZED",`${I(e.expenseInr)} (${e.expense.kgToday.toFixed(1)} kg ${e.effort.staple.name})`,!0),v("1908 EQUIVALENT OUTLAY",`${e.expense.equivalent1908Formatted} (${e.expense.equivalent1908Rs.toFixed(2)} Rs.)`)),v(`STAPLE RATE (${e.effort.staple.name.toUpperCase()})`,`${e.effort.staple.historical_seers_per_rupee_raw} seers/Re. (1 Maund = 37.324 kg)`),v("1-MAUND LABOR (1908)",k(e.effort.daysForMaund1908,e.effort.historicalHoursPerDay),!0),v("1-MAUND LABOR (2026 YOUR SALARY)",k(e.effort.userDaysForMaund2026,e.effort.modernHoursPerDay)),v("1-MAUND LABOR (2026 SAME TRADE)",k(e.effort.occupationDaysForMaund2026,e.effort.modernHoursPerDay)),o+=28,a.fillStyle="#ede2cd",a.fillRect(m,o,g,88),a.strokeStyle="rgba(26, 23, 19, 0.25)",a.lineWidth=1,a.strokeRect(m,o,g,88),a.fillStyle="#1a1713",a.font='700 11px "Cascadia Mono", Consolas, monospace',a.fillText("PRIMARY ARCHIVAL CITATION & PROVENANCE",m+12,o+20),a.fillStyle="#4e453b",a.font='11px "Cascadia Mono", Consolas, monospace',$e(a,`${e.citation} · Status: needs_archival_review · 1 Rs. = 16 Annas = 192 Pies · 1 Seer = 0.9331 kg`,g-24).slice(0,3).forEach((d,u)=>{a.fillText(d,m+12,o+39+u*16)}),new Promise((d,u)=>{s.toBlob(y=>{y?d(y):u(new Error("Failed to encode receipt PNG."))},"image/png")})}const p=ve();let G;function Se(){const e=document.getElementById("app");e&&(e.innerHTML=`
    <div class="ledger-shell">
      ${be()}
      <main>
        ${we(p)}
        ${Ie(p)}
        ${Re(p)}
        ${ke()}
      </main>
    </div>
    ${ue(p)}
  `,Me())}function C(){const e=document.querySelector('[data-region="translator-results"]');e&&(e.innerHTML=ae(p));const r=document.querySelector('[data-region="labor-effort"]');r&&(r.innerHTML=ie(p));const i=document.querySelector('[data-region="receipt-preview"]');i&&(i.innerHTML=se(p)),Ee()}function Ee(){const e=document.getElementById("presets-row");if(!e)return;const r=p.mode==="salary",i=r?Z:ee,t=r?p.salaryInr:p.expenseInr;e.innerHTML=re(i,t)}function xe(){const e=document.getElementById("occupation-select");if(e){const i=B(p.regionId);!i.some(t=>t.slug===p.occupationSlug)&&i[0]&&(p.occupationSlug=i[0].slug),e.innerHTML=i.map(t=>`<option value="${c(t.slug)}" ${t.slug===p.occupationSlug?"selected":""}>${c(t.title)}</option>`).join("")}const r=document.getElementById("staple-select");if(r){const i=A(p.regionId);!i.some(t=>t.slug===p.stapleSlug)&&i[0]&&(p.stapleSlug=i[0].slug),r.innerHTML=i.map(t=>`<option value="${c(t.slug)}" ${t.slug===p.stapleSlug?"selected":""}>${c(t.name)}</option>`).join("")}}function M(e){var i;p.decoderOpen=e;const r=document.getElementById("decoder-drawer");if(r)if(e){r.removeAttribute("hidden");const t=document.getElementById("decoder-currency-input");t==null||t.focus()}else r.setAttribute("hidden",""),(i=document.getElementById("open-decoder-btn"))==null||i.focus()}function O(e){const r=document.getElementById("receipt-toast");r&&(r.textContent=e,G&&window.clearTimeout(G),G=window.setTimeout(()=>{r.textContent=""},2800))}function Me(){var a,n,l,_,o,m,f,g,v,b;document.querySelectorAll("[data-mode]").forEach(d=>{d.addEventListener("click",()=>{const u=d.dataset.mode;if(u===p.mode)return;p.mode=u,document.querySelectorAll("[data-mode]").forEach(S=>{S.setAttribute("aria-pressed",S.dataset.mode===u?"true":"false")});const y=document.getElementById("amount-input-label"),w=document.getElementById("amount-input");y&&(y.textContent=u==="salary"?"Monthly Salary (2026 INR)":"Everyday Expense (2026 INR)"),w&&(w.value=String(u==="salary"?p.salaryInr:p.expenseInr)),C()})});const e=document.getElementById("amount-input");e==null||e.addEventListener("input",()=>{const d=Number(e.value);!Number.isFinite(d)||d<=0||(p.mode==="salary"?p.salaryInr=d:p.expenseInr=d,C())}),(a=document.getElementById("presets-row"))==null||a.addEventListener("click",d=>{const u=d.target.closest("[data-preset-value]");if(!u)return;const y=Number(u.dataset.presetValue);!Number.isFinite(y)||y<=0||(p.mode==="salary"?p.salaryInr=y:p.expenseInr=y,e&&(e.value=String(y)),C())}),(n=document.getElementById("region-select"))==null||n.addEventListener("change",d=>{p.regionId=d.target.value,xe(),C()}),(l=document.getElementById("occupation-select"))==null||l.addEventListener("change",d=>{p.occupationSlug=d.target.value,C()}),(_=document.getElementById("staple-select"))==null||_.addEventListener("change",d=>{p.stapleSlug=d.target.value,C()}),(o=document.getElementById("open-decoder-btn"))==null||o.addEventListener("click",()=>M(!0)),(m=document.getElementById("close-decoder-btn"))==null||m.addEventListener("click",()=>M(!1)),(f=document.getElementById("decoder-drawer"))==null||f.addEventListener("click",d=>{d.target===d.currentTarget&&M(!1)}),document.addEventListener("keydown",d=>{d.key==="Escape"&&p.decoderOpen&&M(!1)});const r=document.getElementById("decoder-currency-input"),i=document.querySelector('[data-region="decoder-currency-output"]');r==null||r.addEventListener("input",()=>{p.currencyExpression=r.value,i&&(i.innerHTML=F(p.currencyExpression))});const t=document.getElementById("decoder-seers-input"),s=document.querySelector('[data-region="decoder-seers-output"]');t==null||t.addEventListener("input",()=>{p.seersExpression=t.value,s&&(s.innerHTML=L(p.seersExpression))}),(g=document.getElementById("decoder-drawer"))==null||g.addEventListener("click",d=>{const u=d.target.closest("[data-currency-sample]");if(u&&r&&i){const w=u.dataset.currencySample??"";p.currencyExpression=w,r.value=w,i.innerHTML=F(w);return}const y=d.target.closest("[data-seers-sample]");if(y&&t&&s){const w=y.dataset.seersSample??"";p.seersExpression=w,t.value=w,s.innerHTML=L(w)}}),(v=document.getElementById("download-receipt-btn"))==null||v.addEventListener("click",async()=>{try{const d=z(p),u=await Ce(d),y=URL.createObjectURL(u),w=document.createElement("a");w.href=y,w.download="time-capsule-1908-receipt.png",document.body.appendChild(w),w.click(),w.remove(),URL.revokeObjectURL(y),O("Downloaded time-capsule-1908-receipt.png")}catch{O("Could not generate receipt PNG in this browser.")}}),(b=document.getElementById("copy-receipt-btn"))==null||b.addEventListener("click",async()=>{const d=Pe(z(p));try{await navigator.clipboard.writeText(d),O("Copied to clipboard")}catch{const u=document.createElement("textarea");u.value=d,u.style.position="fixed",u.style.opacity="0",document.body.appendChild(u),u.select(),document.execCommand("copy"),u.remove(),O("Copied to clipboard")}})}document.getElementById("app")&&Se();
