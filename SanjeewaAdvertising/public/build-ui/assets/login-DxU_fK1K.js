import{t as e}from"./RequestHandler-DtKbh3Ne.js";import{t}from"./ValidatBuilder-DPg4PYww.js";var n=class{static play({redirectUrl:e=`/dashboard`,subtitle:t=`Launching workspace...`,durationMs:n=1850}={}){if(typeof document>`u`)return window.location.href=e,Promise.resolve();try{let t=document.createElement(`link`);t.rel=`prefetch`,t.href=e,t.as=`document`,document.head.appendChild(t)}catch{}this.injectStyles();let r=document.getElementById(`orytingoLoginSplash`);r&&r.remove();let i=document.createElement(`div`);i.id=`orytingoLoginSplash`,i.setAttribute(`role`,`status`),i.setAttribute(`aria-live`,`polite`),i.innerHTML=`
      <div class="ory-splash-backdrop"></div>
      <div class="ory-splash-content">
        <div class="ory-emblem-wrap">
          <svg class="ory-logo-svg" viewBox="0 0 500 355" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Orytingo Logo">
            <defs>
              <radialGradient id="oryCoreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#FF9A52" stop-opacity="0.55" />
                <stop offset="60%" stop-color="#F38B43" stop-opacity="0.18" />
                <stop offset="100%" stop-color="#F38B43" stop-opacity="0" />
              </radialGradient>
              <linearGradient id="oryProgressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#F38B43" />
                <stop offset="55%" stop-color="#FFB37B" />
                <stop offset="100%" stop-color="#FFFFFF" />
              </linearGradient>
            </defs>

            <!-- Soft ambient halo behind orange core -->
            <circle class="ory-core-halo" cx="294" cy="148" r="66" fill="url(#oryCoreGlow)" />

            <!-- Continuous Double-Wall Circuit-C Ribbon + Top & Bottom Traces -->
            <path class="ory-c-ribbon"
                  d="M 210 108 L 239 108 A 68 68 0 0 1 359 128 L 325.1 128 A 37 37 0 1 0 325.1 168 L 359 168 A 68 68 0 0 1 239 188 L 210 188"
                  stroke="#FFFFFF"
                  stroke-width="13"
                  stroke-linecap="round"
                  stroke-linejoin="miter"
                  stroke-miterlimit="6" />

            <!-- Middle Circuit Collar & Horizontal Stem -->
            <path class="ory-mid-collar"
                  d="M 233 130 A 64 64 0 0 0 233 166"
                  stroke="#FFFFFF"
                  stroke-width="13"
                  stroke-linecap="butt" />
            <line class="ory-mid-stem"
                  x1="232" y1="148" x2="169" y2="148"
                  stroke="#FFFFFF"
                  stroke-width="13"
                  stroke-linecap="round" />

            <!-- Three Left Hollow Circuit Terminal Nodes -->
            <circle class="ory-node ory-node-top" cx="197" cy="108" r="12.5" fill="#04060B" stroke="#FFFFFF" stroke-width="8.5" />
            <circle class="ory-node ory-node-mid" cx="154" cy="148" r="14.5" fill="#04060B" stroke="#FFFFFF" stroke-width="9" />
            <circle class="ory-node ory-node-bot" cx="197" cy="188" r="12.5" fill="#04060B" stroke="#FFFFFF" stroke-width="8.5" />

            <!-- Expanding Pulse Ring + Signature Orange Core -->
            <circle class="ory-core-ring" cx="294" cy="148" r="20" stroke="#F38B43" stroke-width="3" fill="none" />
            <circle class="ory-core-dot" cx="294" cy="148" r="20.5" fill="#F38B43" />

            <!-- Wordmark: ORYTINGO -->
            <text class="ory-wordmark"
                  x="252"
                  y="282"
                  text-anchor="middle"
                  fill="#FFFFFF"
                  font-family="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
                  font-weight="800"
                  font-size="50"
                  letter-spacing="5">ORYTINGO</text>

            <!-- Tagline: CODE. INNOVATE. ELEVATE -->
            <text class="ory-tagline"
                  x="254"
                  y="314"
                  text-anchor="middle"
                  fill="#D6DCE8"
                  font-family="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
                  font-weight="500"
                  font-size="13.5"
                  letter-spacing="5.5">CODE. INNOVATE. ELEVATE</text>
          </svg>
        </div>

        <div class="ory-progress-track">
          <div class="ory-progress-bar"></div>
        </div>
        <div class="ory-status-caption">${this.escapeHtml(t)}</div>
      </div>
    `,document.body.appendChild(i),requestAnimationFrame(()=>{i.classList.add(`is-active`)});let a=typeof window.matchMedia==`function`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches?550:n;return new Promise(t=>{setTimeout(()=>{i.classList.add(`is-exiting`),window.location.href=e,t()},a)})}static escapeHtml(e){return String(e||``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#039;`)}static injectStyles(){if(document.getElementById(`orytingoSplashStyles`))return;let e=document.createElement(`style`);e.id=`orytingoSplashStyles`,e.textContent=`
      #orytingoLoginSplash {
        position: fixed;
        inset: 0;
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        pointer-events: all;
        user-select: none;
      }
      #orytingoLoginSplash.is-active {
        opacity: 1;
      }
      .ory-splash-backdrop {
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at 52% 44%, rgba(243, 139, 67, 0.11) 0%, rgba(15, 23, 42, 0.4) 36%, #04060B 75%),
          #04060B;
      }
      .ory-splash-content {
        position: relative;
        z-index: 2;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 24px;
        transform: scale(0.94);
        transition: transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
      }
      #orytingoLoginSplash.is-active .ory-splash-content {
        transform: scale(1);
      }
      .ory-emblem-wrap {
        width: min(340px, 82vw);
        display: flex;
        justify-content: center;
      }
      .ory-logo-svg {
        width: 100%;
        height: auto;
        overflow: visible;
        filter: drop-shadow(0 12px 32px rgba(0, 0, 0, 0.65));
      }
      .ory-c-ribbon {
        stroke-dasharray: 820;
        stroke-dashoffset: 820;
        animation: oryDrawRibbon 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.1s forwards;
      }
      .ory-mid-collar,
      .ory-mid-stem {
        stroke-dasharray: 120;
        stroke-dashoffset: 120;
        animation: oryDrawRibbon 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.38s forwards;
      }
      .ory-node {
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        transform: scale(0.3);
      }
      .ory-node-top {
        animation: oryPopNode 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) 0.42s forwards;
      }
      .ory-node-mid {
        animation: oryPopNode 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) 0.54s forwards;
      }
      .ory-node-bot {
        animation: oryPopNode 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) 0.64s forwards;
      }
      .ory-core-dot {
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        transform: scale(0);
        animation: oryCoreIgnite 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.52s forwards;
      }
      .ory-core-halo {
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        animation: oryHaloPulse 1.4s ease-out 0.58s infinite;
      }
      .ory-core-ring {
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        animation: oryShockwave 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.6s forwards;
      }
      .ory-wordmark {
        opacity: 0;
        transform: translateY(10px);
        animation: oryTextRise 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.68s forwards;
      }
      .ory-tagline {
        opacity: 0;
        transform: translateY(8px);
        animation: oryTextRise 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.84s forwards;
      }
      .ory-progress-track {
        width: 210px;
        height: 3px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.12);
        overflow: hidden;
        margin-top: 14px;
      }
      .ory-progress-bar {
        width: 0%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #F38B43 0%, #FFB076 60%, #FFFFFF 100%);
        box-shadow: 0 0 12px rgba(243, 139, 67, 0.75);
        animation: oryProgressFill 1.65s cubic-bezier(0.25, 0.9, 0.35, 1) 0.12s forwards;
      }
      .ory-status-caption {
        margin-top: 12px;
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.6px;
        color: rgba(226, 232, 240, 0.72);
        opacity: 0;
        animation: oryTextRise 0.45s ease 0.4s forwards;
      }

      @keyframes oryDrawRibbon {
        to { stroke-dashoffset: 0; }
      }
      @keyframes oryPopNode {
        0% { opacity: 0; transform: scale(0.3); }
        100% { opacity: 1; transform: scale(1); }
      }
      @keyframes oryCoreIgnite {
        0% { opacity: 0; transform: scale(0); }
        70% { opacity: 1; transform: scale(1.14); }
        100% { opacity: 1; transform: scale(1); }
      }
      @keyframes oryShockwave {
        0% { opacity: 0.95; transform: scale(1); stroke-width: 4; }
        100% { opacity: 0; transform: scale(2.45); stroke-width: 0.5; }
      }
      @keyframes oryHaloPulse {
        0%, 100% { opacity: 0.55; transform: scale(0.95); }
        50% { opacity: 0.95; transform: scale(1.12); }
      }
      @keyframes oryTextRise {
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes oryProgressFill {
        0% { width: 0%; }
        65% { width: 82%; }
        100% { width: 100%; }
      }
    `,document.head.appendChild(e)}},r=class{constructor(t={}){this.options={...this.getDefaultOptions(),...t},this.http=new e,this.form=null,this.usernameInput=null,this.passwordInput=null,this.statusElement=null,this.submitButton=null,this.submitLabel=null,this.eyeButton=null,this.eyeIcon=null,this.yearElement=null,this.rememberCheckbox=null,this.usernameField=null,this.passwordField=null,this.licenseAgreeCheckbox=null,this.licenseAgreeField=null,this.init()}getDefaultOptions(){return{formId:`form`,usernameId:`email`,passwordId:`pw`,statusId:`status`,submitButtonId:`go`,submitLabelId:`lbl`,eyeButtonId:`eye`,eyeIconId:`eye-i`,yearId:`yr`,rememberId:`rem`,usernameFieldId:`fe`,passwordFieldId:`fp`,minUsernameLength:2,minPasswordLength:0,validatePasswordOnBlur:!1,focusInvalidInput:!0,showValidationSummaryBanner:!1,useStatusIcons:!1,defaultActionUrl:`/advertising/auth/login`,defaultRedirectUrl:`/dashboard`,defaultSubmitLabel:`Sign in`,loadingLabel:`Signing in…`,transitionSubtitle:`Launching workspace...`,invalidCredentialsMessage:`Invalid username or password. Please check your credentials.`,networkErrorMessage:`Unable to connect to sign-in service. Please try again.`}}init(){this.initElements(),this.updateCopyrightYear(),this.updatePasswordEyeIcon(),this.bindEvents()}initElements(){let e=e=>e?document.getElementById(e):null;this.form=e(this.options.formId),this.usernameInput=e(this.options.usernameId),this.passwordInput=e(this.options.passwordId),this.statusElement=e(this.options.statusId),this.submitButton=e(this.options.submitButtonId),this.submitLabel=e(this.options.submitLabelId),this.eyeButton=e(this.options.eyeButtonId),this.eyeIcon=e(this.options.eyeIconId),this.yearElement=e(this.options.yearId),this.rememberCheckbox=e(this.options.rememberId),this.usernameField=e(this.options.usernameFieldId),this.passwordField=e(this.options.passwordFieldId),this.licenseAgreeCheckbox=this.form?.querySelector(`[data-license-agree-checkbox]`)||null,this.licenseAgreeField=this.form?.querySelector(`[data-license-agree-field]`)||null}updateCopyrightYear(){this.yearElement&&(this.yearElement.textContent=String(new Date().getFullYear()))}bindEvents(){this.eyeButton&&this.passwordInput&&this.eyeButton.addEventListener(`click`,()=>this.togglePasswordVisibility()),this.usernameInput&&(this.usernameInput.addEventListener(`blur`,()=>{this.usernameInput.value&&this.validateUsername()}),this.usernameInput.addEventListener(`input`,()=>{this.usernameField?.classList.contains(`bad`)&&this.validateUsername()})),this.passwordInput&&(this.options.validatePasswordOnBlur&&this.passwordInput.addEventListener(`blur`,()=>{this.passwordInput.value&&this.validatePassword()}),this.passwordInput.addEventListener(`input`,()=>{this.updatePasswordEyeIcon(),this.passwordField?.classList.contains(`bad`)&&this.validatePassword()})),this.licenseAgreeCheckbox&&this.licenseAgreeCheckbox.addEventListener(`change`,()=>{(this.licenseAgreeField?.classList.contains(`bad`)||this.licenseAgreeCheckbox.checked)&&this.validateLicenseAgreement()}),this.form&&this.form.addEventListener(`submit`,e=>this.handleSubmit(e)),this.bindExtraEvents()}bindExtraEvents(){}togglePasswordVisibility(){this.passwordInput&&(this.passwordInput.type=this.passwordInput.type===`password`?`text`:`password`,this.updatePasswordEyeIcon())}updatePasswordEyeIcon(){if(!this.passwordInput)return;let e=this.passwordInput.type===`text`;this.eyeButton&&(this.eyeButton.setAttribute(`aria-pressed`,String(e)),this.eyeButton.setAttribute(`aria-label`,e?`Hide password`:`Show password`)),this.renderPasswordEyeIcon(e)}renderPasswordEyeIcon(e){}markField(e,t,n,r=null){if(e&&(e.classList.toggle(`bad`,n),n&&r)){let t=e.querySelector(`.err`);t&&(t.textContent=r)}t&&t.setAttribute(`aria-invalid`,String(n))}resolveUsernameError(e,t){return t.getMessage()}resolvePasswordError(e,t){return t.getMessage()}validateUsername(){if(!this.usernameInput)return!0;let e=this.usernameInput.value.trim(),n=new t;e.includes(`@`)?n.addEmailValidator(e,`email`):n.addTextValidator(e,`username`,50,this.options.minUsernameLength);let r=n.validate(),i=r.getStatus(),a=i?this.resolveUsernameError(e,r):``;return this.markField(this.usernameField,this.usernameInput,i,a),!i}validatePassword(){if(!this.passwordInput)return!0;let e=this.passwordInput.value,n=new t().addPasswordValidator(e,e,100,this.options.minPasswordLength).validate(),r=n.getStatus(),i=r?this.resolvePasswordError(e,n):``;return this.markField(this.passwordField,this.passwordInput,r,i),!r}validateLicenseAgreement(){if(!this.licenseAgreeCheckbox)return!0;let e=!!this.licenseAgreeCheckbox.checked;return this.markField(this.licenseAgreeField,this.licenseAgreeCheckbox,!e,e?null:`Please agree to the Software License Agreement to continue.`),e}validateForm(){let e=this.validateUsername(),t=this.validatePassword(),n=this.validateLicenseAgreement();return!e||!t||!n?(this.options.showValidationSummaryBanner&&this.setStatus(!n&&e&&t?`Please agree to the Software License Agreement to continue.`:`Please correct the errors before submitting.`,`error`),this.options.focusInvalidInput&&(e?t?this.licenseAgreeCheckbox?.focus():this.passwordInput?.focus():this.usernameInput?.focus()),!1):!0}setLoading(e,t=null){this.submitButton&&(this.submitButton.disabled=e,this.submitButton.classList.toggle(`load`,e)),this.submitLabel&&(this.submitLabel.textContent=e?t||this.options.loadingLabel:this.options.defaultSubmitLabel)}setStatus(e,t=`error`){if(this.statusElement){if(!e)this.statusElement.className=`status`,this.statusElement.innerHTML=``;else if(t===`error`?this.statusElement.className=`status show is-error`:t===`success`?this.statusElement.className=`status show is-success`:this.statusElement.className=`status show`,this.options.useStatusIcons){let n=t===`error`?`fa-triangle-exclamation`:`fa-circle-check`;this.statusElement.innerHTML=``;let r=document.createElement(`i`);r.className=`fa-solid ${n}`;let i=document.createElement(`span`);i.textContent=e,this.statusElement.appendChild(r),this.statusElement.appendChild(document.createTextNode(` `)),this.statusElement.appendChild(i)}else this.statusElement.textContent=e}}clearStatus(){this.setStatus(``,`normal`)}getCsrfToken(){let e=document.querySelector(`meta[name="csrf-token"]`),t=this.form?.querySelector(`input[name="_token"]`);return e?.getAttribute(`content`)||t?.value||``}extractErrorMessage(e,t){if(!e)return t;let n=e.data||e.response?.data||e;if(n?.message)return n.message;if(n?.error)return n.error;if(n?.errors&&typeof n.errors==`object`){let e=Object.values(n.errors).flat().join(` `);if(e)return e}return e.message||t}async playSuccessTransition(e){await n.play({redirectUrl:e,subtitle:this.options.transitionSubtitle})}async handleAuthResponse(e,t){if(e&&e.success!==!1){let n=e?.data?.redirect_url||e?.redirect_url||t;return await this.playSuccessTransition(n),{handled:!0,redirecting:!0}}return{handled:!1,redirecting:!1}}async handleAuthError(e){return{handled:!1,redirecting:!1}}async handleSubmit(e){if(e.preventDefault(),this.clearStatus(),!this.validateForm())return;this.setLoading(!0);let t={username:this.usernameInput?.value.trim()||``,password:this.passwordInput?.value||``,remember:this.rememberCheckbox?this.rememberCheckbox.checked:!1};this.licenseAgreeCheckbox&&(t.agree_license=!!this.licenseAgreeCheckbox.checked);let n=this.form?.getAttribute(`action`)||this.options.defaultActionUrl,r=this.form?.dataset?.redirect||this.form?.getAttribute(`data-redirect`)||this.options.defaultRedirectUrl,i=!1;try{let e=await this.http.post(n,t),a=await this.handleAuthResponse(e,r);i=a.redirecting,a.handled||this.setStatus(this.extractErrorMessage(e,this.options.invalidCredentialsMessage),`error`)}catch(e){let t=await this.handleAuthError(e);i=t.redirecting,t.handled||this.setStatus(this.extractErrorMessage(e,this.options.networkErrorMessage),`error`)}finally{i||this.setLoading(!1)}}},i=class extends r{getDefaultOptions(){return{...super.getDefaultOptions(),formId:`form`,usernameId:`email`,passwordId:`pw`,statusId:`status`,submitButtonId:`go`,submitLabelId:`lbl`,eyeButtonId:`eye`,eyeIconId:`eye-i`,yearId:`yr`,rememberId:`rem`,usernameFieldId:`fe`,passwordFieldId:`fp`,minUsernameLength:2,minPasswordLength:0,validatePasswordOnBlur:!1,focusInvalidInput:!0,showValidationSummaryBanner:!1,useStatusIcons:!1,defaultActionUrl:`/advertising/auth/login`,defaultRedirectUrl:`/dashboard`,defaultSubmitLabel:`Sign in`,loadingLabel:`Signing in…`,transitionSubtitle:`Signing in to your workspace...`}}initElements(){super.initElements();let e=e=>document.getElementById(e);this.loginFormSection=e(`loginFormSection`),this.loginPermissionCard=e(`loginPermissionCard`),this.btnRequestAccess=e(`btnRequestAccess`),this.btnBackToLogin=e(`btnBackToLogin`),this.permUserId=e(`permUserId`),this.permUserName=e(`permUserName`),this.permUserAvatar=e(`permUserAvatar`),this.permUserTag=e(`permUserTag`),this.permUserStatus=e(`permUserStatus`),this.permStatus=e(`permStatus`),this.permSpin=e(`permSpin`),this.btnRequestIcon=e(`btnRequestIcon`),this.btnRequestLabel=e(`btnRequestLabel`)}bindExtraEvents(){this.btnRequestAccess&&this.btnRequestAccess.addEventListener(`click`,()=>this.handleRequestAccess()),this.btnBackToLogin&&this.btnBackToLogin.addEventListener(`click`,()=>this.hidePermissionCard())}renderPasswordEyeIcon(e){this.eyeIcon&&(this.eyeIcon.innerHTML=e?`<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`:`<path d="M3 3l18 18"/><path d="M10.600 6.100A9.700 9.700 0 0112 5c6.500 0 10 7 10 7a17 17 0 01-3.200 4M6.600 6.600A17 17 0 002 12s3.500 7 10 7c1.600 0 3-.4 4.300-1"/><path d="M9.900 9.900a3 3 0 004.200 4.200"/>`)}async handleAuthResponse(e,t){return e?.requires_permissions?(window.location.href=e.redirect_url||`/access-restricted`,{handled:!0,redirecting:!0}):e?.is_admin?(this.setStatus(e.message||`Administrators must log in via the Admin Portal at /admin/login.`,`error`),{handled:!0,redirecting:!1}):super.handleAuthResponse(e,t)}async handleAuthError(e){return e?.data?.requires_permissions?(window.location.href=e.data.redirect_url||`/access-restricted`,{handled:!0,redirecting:!0}):e?.data?.is_admin?(this.setStatus(e.data.message||`Administrators must log in via the Admin Portal at /admin/login.`,`error`),{handled:!0,redirecting:!1}):{handled:!1,redirecting:!1}}showPermissionCard(e={}){this.loginFormSection&&(this.loginFormSection.style.display=`none`),this.loginPermissionCard&&(this.loginPermissionCard.style.display=`block`),this.permUserId&&(this.permUserId.value=e.id||``),this.permUserName&&(this.permUserName.textContent=e.name||e.username||`Staff Member`),this.permUserAvatar&&(this.permUserAvatar.textContent=e.initials||`U`),this.permUserTag&&(this.permUserTag.textContent=`@${e.username||`user`}`),this.permUserStatus&&(this.permUserStatus.textContent=e.status||`Active`),this.btnRequestAccess&&(this.btnRequestAccess.disabled=!1,this.btnRequestAccess.classList.remove(`sent-success`)),this.btnRequestLabel&&(this.btnRequestLabel.textContent=`Request Permissions from Admin`),this.btnRequestIcon&&(this.btnRequestIcon.style.display=`inline-block`,this.btnRequestIcon.className=`fa-solid fa-paper-plane`),this.permSpin&&(this.permSpin.style.display=`none`),this.permStatus&&(this.permStatus.className=`status`,this.permStatus.textContent=``)}hidePermissionCard(){this.loginPermissionCard&&(this.loginPermissionCard.style.display=`none`),this.loginFormSection&&(this.loginFormSection.style.display=`block`),this.passwordInput&&(this.passwordInput.value=``,this.passwordInput.focus()),this.clearStatus()}async handleRequestAccess(){let e=this.permUserId?.value;if(e){this.btnRequestAccess&&(this.btnRequestAccess.disabled=!0),this.permSpin&&(this.permSpin.style.display=`inline-block`),this.btnRequestIcon&&(this.btnRequestIcon.style.display=`none`),this.btnRequestLabel&&(this.btnRequestLabel.textContent=`Sending Request…`);try{let t=await this.http.post(`/advertising/permissions/request`,{user_id:parseInt(e,10)});this.btnRequestAccess&&(this.btnRequestAccess.classList.add(`sent-success`),this.btnRequestAccess.disabled=!0),this.permSpin&&(this.permSpin.style.display=`none`),this.btnRequestIcon&&(this.btnRequestIcon.style.display=`inline-block`,this.btnRequestIcon.className=`fa-solid fa-circle-check`),this.btnRequestLabel&&(this.btnRequestLabel.textContent=`Request Sent to Administrators!`),this.permStatus&&(this.permStatus.className=`status show is-success`,this.permStatus.textContent=t?.message||`Notification delivered to all Administrators. You will be able to log in once permissions are granted.`)}catch(e){this.btnRequestAccess&&(this.btnRequestAccess.disabled=!1),this.permSpin&&(this.permSpin.style.display=`none`),this.btnRequestIcon&&(this.btnRequestIcon.style.display=`inline-block`),this.btnRequestLabel&&(this.btnRequestLabel.textContent=`Retry Requesting Permissions`),this.permStatus&&(this.permStatus.className=`status show is-error`,this.permStatus.textContent=e?.data?.message||e?.message||`Failed to submit permission request. Please contact your administrator directly.`)}}}},a=class extends r{getDefaultOptions(){return{...super.getDefaultOptions(),formId:`adminLoginForm`,usernameId:`adminUsername`,passwordId:`adminPassword`,statusId:`adminStatusBanner`,submitButtonId:`adminSubmitBtn`,submitLabelId:`adminSubmitLabel`,eyeButtonId:`adminPasswordToggle`,eyeIconId:null,rememberId:`adminRemember`,usernameFieldId:`adminUsernameField`,passwordFieldId:`adminPasswordField`,yearId:`adminCopyrightYear`,minUsernameLength:3,minPasswordLength:4,validatePasswordOnBlur:!0,focusInvalidInput:!0,showValidationSummaryBanner:!0,useStatusIcons:!0,defaultActionUrl:`/admin/login`,defaultRedirectUrl:`/admin/dashboard`,defaultSubmitLabel:`Authenticate & Enter Console`,loadingLabel:`Verifying Credentials...`,transitionSubtitle:`Initializing Administrator Console...`,invalidCredentialsMessage:`Invalid administrator credentials or access denied.`,networkErrorMessage:`Authentication failed. Please check credentials and try again.`}}renderPasswordEyeIcon(e){if(!this.eyeButton)return;let t=this.eyeButton.querySelector(`i`);t&&(t.className=e?`fa-solid fa-eye`:`fa-solid fa-eye-slash`)}resolveUsernameError(e){return e?`Admin username must be at least 3 characters.`:`Enter your administrator username or email.`}resolvePasswordError(e){return e?`Password must be at least 4 characters.`:`Enter your administrator security key.`}async handleAuthResponse(e,t){if(e&&(e.success||e.status===`success`||e.data)){let n=e?.data?.redirect_url||e?.redirect_url||t;return await this.playSuccessTransition(n),{handled:!0,redirecting:!0}}return{handled:!1,redirecting:!1}}};export{i as n,r,a as t};