import{t as e}from"./RequestHandler-DtKbh3Ne.js";import{t}from"./ConfirmModalHelper-DIXQ4YSY.js";import{t as n}from"./LiveSyncManager-jxbHYhVd.js";var r=class{constructor(){this.http=new e}async fetchDashboardData(){return(await this.http.get(`/advertising/transport/data`))?.data||null}async createVehicle(e){return this.http.post(`/advertising/transport/vehicles`,e)}async updateVehicle(e,t){return this.http.put(`/advertising/transport/vehicles/${e}`,t)}async updateVehicleStatus(e,t){return this.http.patch(`/advertising/transport/vehicles/${e}/status`,{status:t})}async fetchVehicleHistory(e){return(await this.http.get(`/advertising/transport/vehicles/${e}/history`))?.data||null}async assignVehicleDriver(e,t){return this.http.patch(`/advertising/transport/vehicles/${e}/driver`,t)}async deleteVehicle(e){return this.http.delete(`/advertising/transport/vehicles/${e}`)}async startDispatch(e){return this.http.post(`/advertising/transport/trips`,e)}async assignTripDriver(e,t){return this.http.patch(`/advertising/transport/trips/${e}/driver`,{staff_id:t})}async completeTrip(e,t){return this.http.patch(`/advertising/transport/trips/${e}/complete`,t)}async deleteTrip(e){return this.http.delete(`/advertising/transport/trips/${e}`)}async addDieselPrice(e){return this.http.post(`/advertising/transport/diesel-prices`,e)}async registerDriver(e){return this.http.post(`/advertising/transport/drivers`,e)}async addServiceHistory(e){return this.http.post(`/advertising/transport/services`,e)}async deleteServiceHistory(e){return this.http.delete(`/advertising/transport/services/${e}`)}},i=class extends r{},a=class{static escapeHtml(e){return e==null?``:String(e).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#039;`)}static formatQty(e){let t=parseFloat(e);return isNaN(t)?`0`:String(Number(t.toFixed(3)))}static formatCurrency(e){return`Rs. ${(parseFloat(e)||0).toLocaleString(`en-LK`,{minimumFractionDigits:2,maximumFractionDigits:2})}`}static buildRow(e){let t=!e.is_completed,n=e.print_job_code?`<div class="trp-job-pill"><i class="fa-solid fa-print"></i> ${this.escapeHtml(e.print_job_code)}${e.print_job_customer?` • `+this.escapeHtml(e.print_job_customer):``}</div>`:``,r=e.notes?`<div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${this.escapeHtml(e.notes)}</div>`:``,i=e.is_completed?`<div style="font-family: monospace; font-size: 12px;">${Number(e.start_km).toLocaleString()} &rarr; <strong>${Number(e.end_km).toLocaleString()} km</strong></div>
         <div style="font-size: 11.5px; font-weight: 700; color: #1677ff;">${Number(e.distance_km).toLocaleString()} km trip</div>`:`<div style="font-family: monospace; font-size: 12px;">Start: <strong>${Number(e.start_km).toLocaleString()} km</strong></div>
         <div style="font-size: 11px; color: #d97706;">Awaiting return reading</div>`,a=e.is_completed?`<div><strong>${this.formatQty(e.diesel_liters||0)} L</strong> <span style="font-size: 11px; color: var(--text-muted);">@ Rs. ${Number(e.diesel_rate||0).toFixed(2)}</span></div>
         <div style="font-weight: 800; color: #059669;">${this.formatCurrency(e.diesel_cost||0)}</div>
         ${e.actual_km_per_liter?`<span class="trp-eff-pill">${e.actual_km_per_liter} km/L</span>`:``}`:`<span style="font-size: 11.5px; color: var(--text-muted); font-style: italic;">Log on completion</span>`,o=t?`<span class="trp-status-pill transit"><i class="fa-solid fa-spinner fa-spin"></i> In Transit</span>`:`<span class="trp-status-pill completed"><i class="fa-solid fa-circle-check"></i> Completed</span>`,s=t?`<button type="button" class="trp-btn-complete" data-action="complete-trip" data-trip-id="${e.id}" title="Complete transport and record diesel used">
           <i class="fa-solid fa-gas-pump"></i> Complete &amp; Diesel
         </button>
         <button type="button" class="trp-btn-icon" data-action="change-trip-driver" data-trip-id="${e.id}" title="Change driver on this vehicle">
           <i class="fa-solid fa-user-pen"></i>
         </button>`:`<button type="button" class="trp-btn-icon" data-action="complete-trip" data-trip-id="${e.id}" title="Edit completion odometer or diesel log">
           <i class="fa-solid fa-pen-to-square"></i> Fuel
         </button>`;return`
      <tr class="${t?`trp-row-transit`:``}">
        <td style="font-family: monospace; font-weight: 700; color: #1677ff;">${this.escapeHtml(e.trip_code)}</td>
        <td>
          <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${e.truck_id}" style="cursor: pointer;" title="Click to view vehicle profile"><i class="fa-solid fa-truck"></i> ${this.escapeHtml(e.truck_register)}</span>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 3px;">${this.escapeHtml(e.truck_model)}</div>
        </td>
        <td>
          <div style="font-weight: 700;">${this.escapeHtml(e.driver_name)}</div>
          <div style="font-size: 11px; color: var(--text-muted);">${this.escapeHtml(e.driver_mobile||e.driver_type)}</div>
        </td>
        <td style="max-width: 240px;">
          <div style="font-weight: 600;">${this.escapeHtml(e.destination||`Standard Delivery Route`)}</div>
          ${n}
          ${r}
        </td>
        <td>
          <div style="font-size: 11.5px;"><strong>Out:</strong> ${this.escapeHtml(e.start_formatted)}</div>
          <div style="font-size: 11.5px; color: ${t?`#d97706`:`var(--text-muted)`};"><strong>In:</strong> ${this.escapeHtml(e.end_formatted)}</div>
        </td>
        <td>${i}</td>
        <td>${a}</td>
        <td>${o}</td>
        <td class="text-right">
          <div class="trp-actions">
            ${s}
            <button type="button" class="trp-btn-icon danger" data-action="delete-trip" data-trip-id="${e.id}" title="Delete trip record">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `}},o=class{render(e=[],t={}){let n=document.getElementById(`trpDispatchesTbody`);if(!n)return;let r=(t.search||``).trim().toLowerCase(),i=t.status||`ALL`,o=t.vehicleId||`ALL`,s=t.date||``,c=e.filter(e=>!(i!==`ALL`&&e.status!==i||o!==`ALL`&&String(e.truck_id)!==String(o)||s&&e.start_date!==s||r&&!`${e.trip_code} ${e.truck_register} ${e.truck_model} ${e.driver_name} ${e.destination} ${e.print_job_code||``} ${e.print_job_customer||``} ${e.notes||``}`.toLowerCase().includes(r)));n.innerHTML=c.length===0?`
        <tr>
          <td colspan="9" class="trp-empty-row">
            <i class="fa-solid fa-truck-ramp-box" style="font-size: 22px; display: block; margin-bottom: 8px; color: #1677ff; opacity: 0.65;"></i>
            No transport dispatches match the current filters. Click <strong>"Start Transport"</strong> to dispatch a vehicle.
          </td>
        </tr>
      `:c.map(e=>a.buildRow(e)).join(``)}},s=class{static STATUS_PRIORITY={"On Trip":0,Available:1,Maintenance:2};static sortVehiclesByState(e=[]){return[...e].sort((e,t)=>{let n=e.status===`On Trip`||e.active_trip_id?`On Trip`:e.status||`Available`,r=t.status===`On Trip`||t.active_trip_id?`On Trip`:t.status||`Available`,i=this.STATUS_PRIORITY[n]??3,a=this.STATUS_PRIORITY[r]??3;return i===a?(Number(e.id)||0)-(Number(t.id)||0):i-a})}static resolveStateKey(e){return e.status===`On Trip`||e.active_trip_id?`ontrip`:e.status===`Maintenance`?`maintenance`:`available`}static buildNextServiceSummary(e){if(!e.next_service_km)return`<span style="font-size: 11px; color: var(--text-muted);">No service logged</span>`;let t=Number(e.remaining_service_km??0);return t<=0?`<span class="trp-svc-pill overdue" title="Next service was due at ${Number(e.next_service_km).toLocaleString()} km"><i class="fa-solid fa-triangle-exclamation"></i> Overdue (${Math.abs(t).toLocaleString()} km)</span>`:t<=500?`<span class="trp-svc-pill due_soon" title="Next service due at ${Number(e.next_service_km).toLocaleString()} km"><i class="fa-solid fa-bell"></i> Due in ${t.toLocaleString()} km</span>`:`<span class="trp-svc-pill ok" title="Last serviced: ${a.escapeHtml(e.last_service_formatted||`—`)}"><i class="fa-solid fa-screwdriver-wrench"></i> Next: ${Number(e.next_service_km).toLocaleString()} km</span>`}static buildCard(e){let t=e=>a.escapeHtml(e),n=e=>a.formatQty(e),r=e=>a.formatCurrency(e),i=this.resolveStateKey(e),o=i===`ontrip`,s=e.active_trip_id?`<div class="trp-vehicle-live-route">
           <i class="fa-solid fa-route"></i>
           <span>In Transit: <strong>${t(e.active_trip_destination||`Active Delivery`)}</strong> (${t(e.active_trip_driver_name||`Assigned Driver`)})</span>
         </div>`:``,c=e.default_driver_name?`<div style="min-width: 0;">
           <div style="font-size: 12.5px; font-weight: 700; color: var(--text);">${t(e.default_driver_name)}</div>
           <div style="font-size: 11px; color: var(--text-muted);">${t(e.default_driver_mobile||`Default Assigned Driver`)}</div>
         </div>`:`<div style="font-size: 12px; color: var(--text-muted); font-style: italic;">No default driver assigned</div>`,l=o?`<button type="button" class="trp-btn-icon is-disabled" disabled aria-disabled="true" title="Cannot change driver while vehicle is On Trip">
           <i class="fa-solid fa-lock"></i> Set Driver
         </button>`:`<button type="button" class="trp-btn-icon" data-action="assign-vehicle-driver" data-vehicle-id="${e.id}" title="Assign or change driver">
           <i class="fa-solid fa-user-gear"></i> Set Driver
         </button>`,u=i===`available`?`<button type="button" class="trp-btn-icon" style="color: #1677ff; border-color: rgba(22,119,255,0.35);" data-action="dispatch-this-vehicle" data-vehicle-id="${e.id}">
             <i class="fa-solid fa-paper-plane"></i> Dispatch
           </button>`:e.active_trip_id?`<button type="button" class="trp-btn-complete" data-action="complete-trip" data-trip-id="${e.active_trip_id}">
               <i class="fa-solid fa-gas-pump"></i> Complete
             </button>`:``;return`
      <article class="trp-vehicle-card is-state-${i} ${o?`is-ontrip`:``}">
        <div class="trp-vehicle-card-top">
          <div class="trp-vehicle-card-identity">
            <div class="trp-vehicle-card-avatar">
              <i class="fa-solid fa-truck-front"></i>
            </div>
            <div style="min-width: 0;">
              <h4 class="trp-vehicle-card-title">
                <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${e.id}" style="cursor: pointer;"><i class="fa-solid fa-truck"></i> ${t(e.register)}</span>
                <span style="font-size: 11px; font-family: monospace; color: var(--text-muted);">${t(e.vehicle_code)}</span>
              </h4>
              <div class="trp-vehicle-card-sub">${t(e.model_name)}</div>
            </div>
          </div>
          <span class="trp-status-pill ${i}">${t(e.status)}</span>
        </div>

        ${s}

        <div class="trp-vehicle-metrics-grid">
          <div class="trp-vehicle-metric-box">
            <span class="lbl">Current Odometer</span>
            <strong class="val" style="font-family: monospace;">${Number(e.current_km||0).toLocaleString()} km</strong>
          </div>
          <div class="trp-vehicle-metric-box">
            <span class="lbl">Fuel Efficiency</span>
            <strong class="val" style="color: #7c3aed;">${e.fuel_efficiency?`${e.fuel_efficiency} km/L`:`—`}</strong>
          </div>
          <div class="trp-vehicle-metric-box">
            <span class="lbl">Lifetime Trips</span>
            <strong class="val">${e.trips_count} Trip${e.trips_count===1?``:`s`} (${Number(e.total_km||0).toLocaleString()} km)</strong>
          </div>
          <div class="trp-vehicle-metric-box">
            <span class="lbl">Lifetime Diesel</span>
            <strong class="val" style="color: #059669;">${n(e.total_diesel_liters||0)} L (${r(e.total_diesel_cost||0)})</strong>
          </div>
        </div>

        <div class="trp-vehicle-driver-bar">
          <div class="trp-vehicle-driver-info">
            <i class="fa-solid fa-id-card-clip"></i>
            ${c}
          </div>
          ${l}
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 0;">
          <span style="font-size: 11.5px; font-weight: 600; color: var(--text-muted);">Service Schedule</span>
          ${this.buildNextServiceSummary(e)}
        </div>

        <div class="trp-vehicle-card-footer">
          <button type="button" class="trp-btn-icon" data-action="view-vehicle" data-vehicle-id="${e.id}" title="View vehicle profile, service & status history">
            <i class="fa-solid fa-eye"></i> History
          </button>
          <div class="trp-actions">
            ${u}
            ${o?``:i===`maintenance`?`<button type="button" class="trp-btn-icon ready" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Available" title="Mark vehicle Available (Complete Maintenance)">
                       <i class="fa-solid fa-circle-check"></i> Ready
                     </button>`:`<button type="button" class="trp-btn-icon maint" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Maintenance" title="Move vehicle to Maintenance">
                       <i class="fa-solid fa-screwdriver-wrench"></i>
                     </button>`}
            <button type="button" class="trp-btn-icon" data-action="open-service-modal" data-vehicle-id="${e.id}" title="Log service record for this vehicle">
              <i class="fa-solid fa-clipboard-list"></i>
            </button>
            <button type="button" class="trp-btn-icon" data-action="edit-vehicle" data-vehicle-id="${e.id}" title="Edit vehicle details">
              <i class="fa-solid fa-pen"></i>
            </button>
            ${e.trips_count===0?`<button type="button" class="trp-btn-icon danger" data-action="delete-vehicle" data-vehicle-id="${e.id}" title="Remove vehicle">
                     <i class="fa-solid fa-trash-can"></i>
                   </button>`:``}
          </div>
        </div>
      </article>
    `}static buildTableRow(e){let t=e=>a.escapeHtml(e),n=e=>a.formatQty(e),r=e=>a.formatCurrency(e),i=this.resolveStateKey(e),o=i===`ontrip`,s=e.default_driver_name?`<div style="font-weight: 700;">${t(e.default_driver_name)}</div>
         <div style="font-size: 11px; color: var(--text-muted);">${t(e.default_driver_mobile||`Default Driver`)}</div>`:`<span style="color: var(--text-muted); font-style: italic;">No default driver</span>`,c=e.active_trip_id?`<div style="font-size: 11px; color: #0284c7; margin-top: 2px;"><i class="fa-solid fa-route"></i> Active: ${t(e.active_trip_destination||`In Transit`)}</div>`:``,l=e.fuel_efficiency?`<span class="trp-eff-pill">${e.fuel_efficiency} km/L</span>`:`<span style="color: var(--text-muted);">—</span>`,u=o?`<button type="button" class="trp-btn-icon is-disabled" disabled aria-disabled="true" title="Cannot change driver while vehicle is On Trip">
           <i class="fa-solid fa-lock"></i> Set Driver
         </button>`:`<button type="button" class="trp-btn-icon" data-action="assign-vehicle-driver" data-vehicle-id="${e.id}" title="Assign or change driver for this vehicle">
           <i class="fa-solid fa-id-badge"></i> Set Driver
         </button>`;return`
      <tr class="trp-vehicle-row is-state-${i}">
        <td>
          <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${e.id}" style="cursor: pointer;"><i class="fa-solid fa-truck"></i> ${t(e.register)}</span>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${t(e.vehicle_code)}</div>
        </td>
        <td style="font-weight: 600;">
          ${t(e.model_name)}
          ${c}
        </td>
        <td>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <div>${s}</div>
            ${u}
          </div>
        </td>
        <td style="font-family: monospace; font-weight: 700;">
          <div>${Number(e.current_km||0).toLocaleString()} km</div>
          <div style="margin-top: 3px;">${this.buildNextServiceSummary(e)}</div>
        </td>
        <td>${l}</td>
        <td>
          <div style="font-weight: 600;">${e.trips_count} Trip${e.trips_count===1?``:`s`} • ${Number(e.total_km||0).toLocaleString()} km</div>
          <div style="font-size: 11px; color: #059669; font-weight: 600;">${n(e.total_diesel_liters||0)} L (${r(e.total_diesel_cost||0)})</div>
        </td>
        <td>
          <span class="trp-status-pill ${i}">${t(e.status)}</span>
        </td>
        <td class="text-right">
          <div class="trp-actions">
            <button type="button" class="trp-btn-icon" data-action="view-vehicle" data-vehicle-id="${e.id}" title="View vehicle profile, service & status history">
              <i class="fa-solid fa-eye"></i>
            </button>
            ${i===`available`?`<button type="button" class="trp-btn-icon" style="color: #1677ff; border-color: rgba(22,119,255,0.35);" data-action="dispatch-this-vehicle" data-vehicle-id="${e.id}" title="Start transport with this vehicle">
                     <i class="fa-solid fa-paper-plane"></i> Dispatch
                   </button>`:e.active_trip_id?`<button type="button" class="trp-btn-complete" data-action="complete-trip" data-trip-id="${e.active_trip_id}" title="Complete active trip and log diesel">
                       <i class="fa-solid fa-gas-pump"></i> Complete
                     </button>`:``}
            ${o?``:i===`maintenance`?`<button type="button" class="trp-btn-icon ready" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Available" title="Return from Maintenance to Available">
                       <i class="fa-solid fa-circle-check"></i> Ready
                     </button>`:`<button type="button" class="trp-btn-icon maint" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Maintenance" title="Move vehicle to Maintenance">
                       <i class="fa-solid fa-screwdriver-wrench"></i>
                     </button>`}
            <button type="button" class="trp-btn-icon" data-action="open-service-modal" data-vehicle-id="${e.id}" title="Log service record">
              <i class="fa-solid fa-clipboard-list"></i>
            </button>
            <button type="button" class="trp-btn-icon" data-action="edit-vehicle" data-vehicle-id="${e.id}" title="Edit vehicle details">
              <i class="fa-solid fa-pen"></i>
            </button>
            ${e.trips_count===0?`<button type="button" class="trp-btn-icon danger" data-action="delete-vehicle" data-vehicle-id="${e.id}" title="Remove vehicle">
                     <i class="fa-solid fa-trash-can"></i>
                   </button>`:``}
          </div>
        </td>
      </tr>
    `}},c=class{render(e=[],t={}){let n=document.getElementById(`trpVehiclesTbody`),r=document.getElementById(`trpVehiclesCardsView`),i=(t.search||``).trim().toLowerCase(),a=t.status||`ALL`,o=s.sortVehiclesByState(e).filter(e=>!(a!==`ALL`&&e.status!==a||i&&!`${e.register} ${e.model_name} ${e.default_driver_name||``} ${e.active_trip_driver_name||``}`.toLowerCase().includes(i)));r&&(r.innerHTML=o.length===0?`
          <div style="grid-column: 1 / -1; text-align: center; padding: 40px 20px; color: var(--text-muted);">
            <i class="fa-solid fa-truck-front" style="font-size: 24px; color: #1677ff; opacity: 0.65; display: block; margin-bottom: 8px;"></i>
            No fleet vehicles match your search. Click <strong>"Add New Vehicle"</strong> to register a vehicle.
          </div>
        `:o.map(e=>s.buildCard(e)).join(``)),n&&(n.innerHTML=o.length===0?`
        <tr>
          <td colspan="8" class="trp-empty-row">
            No fleet vehicles found. Click <strong>"Add Vehicle"</strong> to register a truck, van, or three-wheeler.
          </td>
        </tr>
      `:o.map(e=>s.buildTableRow(e)).join(``))}},l=class{static buildRow(e){let t=e=>a.escapeHtml(e),n=e=>a.formatQty(e),r=Array.isArray(e.assigned_vehicles)&&e.assigned_vehicles.length>0?e.assigned_vehicles.map(e=>`<span class="trp-plate-badge" style="margin-right: 4px;"><i class="fa-solid fa-truck"></i> ${t(e)}</span>`).join(``):`<span style="color: var(--text-muted);">—</span>`,i=e.is_on_trip?`<span class="trp-status-pill transit"><i class="fa-solid fa-route"></i> On Trip (${t(e.active_trip_truck||``)})</span>`:e.is_active?`<span class="trp-status-pill available"><i class="fa-solid fa-circle-check"></i> Available</span>`:`<span class="trp-status-pill maintenance">${t(e.status)}</span>`;return`
      <tr>
        <td>
          <div style="font-weight: 700;">${t(e.full_name)}</div>
          <div style="font-size: 11px; color: #0284c7; font-weight: 600;">${t(e.staff_type)}</div>
        </td>
        <td style="font-family: monospace;">${t(e.nic)}</td>
        <td>${t(e.mobile)}</td>
        <td>${r}</td>
        <td>${i}</td>
        <td>
          <div style="font-weight: 600;">${e.transports_count} Trip${e.transports_count===1?``:`s`} • ${Number(e.total_km||0).toLocaleString()} km</div>
          <div style="font-size: 11px; color: var(--text-muted);">${n(e.total_diesel_liters||0)} L Diesel Logged</div>
        </td>
      </tr>
    `}},u=class{render(e=[],t=``){let n=document.getElementById(`trpDriversTbody`);if(!n)return;let r=(t||``).trim().toLowerCase(),i=e.filter(e=>!r||`${e.full_name} ${e.nic} ${e.mobile} ${(e.assigned_vehicles||[]).join(` `)}`.toLowerCase().includes(r));n.innerHTML=i.length===0?`
        <tr>
          <td colspan="6" class="trp-empty-row">
            No drivers registered yet. Click <strong>"Add Driver"</strong> to register a driver.
          </td>
        </tr>
      `:i.map(e=>l.buildRow(e)).join(``)}},d=class{static buildRow(e,t,n=[]){let r=e=>a.escapeHtml(e),i=e=>a.formatCurrency(e),o=t===0?`<span class="trp-status-pill available"><i class="fa-solid fa-bolt"></i> Current Active Rate</span>`:`<span class="trp-status-pill" style="background: rgba(100,116,139,0.12); color: var(--text-muted);">Historical Rate</span>`,s=n[t+1],c=`<span class="trp-diesel-delta is-flat">Initial Rate</span>`;if(s){let t=parseFloat(e.price)||0,n=parseFloat(s.price)||0,r=t-n,i=n>0?(r/n*100).toFixed(1):`0.0`;c=r>.004?`<span class="trp-diesel-delta is-up"><i class="fa-solid fa-arrow-trend-up"></i> +Rs. ${r.toFixed(2)} (+${i}%)</span>`:r<-.004?`<span class="trp-diesel-delta is-down"><i class="fa-solid fa-arrow-trend-down"></i> -Rs. ${Math.abs(r).toFixed(2)} (${i}%)</span>`:`<span class="trp-diesel-delta is-flat"><i class="fa-solid fa-minus"></i> No change</span>`}return`
      <tr>
        <td style="font-family: monospace; font-weight: 700;">#DSL-${String(e.id).padStart(3,`0`)}</td>
        <td>${r(e.date_formatted)}</td>
        <td style="font-weight: 800; font-size: 14px; color: #059669;">${i(e.price)} / L</td>
        <td>${c}</td>
        <td>${e.transports_count} Trip${e.transports_count===1?``:`s`}</td>
        <td>${o}</td>
      </tr>
    `}},f=class{constructor(){this.dieselChartInstance=null}render(e=[]){this.renderStatsAndChart(e);let t=document.getElementById(`trpDieselTbody`);t&&(t.innerHTML=e.length===0?`
        <tr>
          <td colspan="6" class="trp-empty-row">No diesel price history recorded yet.</td>
        </tr>
      `:e.map((t,n)=>d.buildRow(t,n,e)).join(``))}renderStatsAndChart(e=[]){let t=(e,t,n=``)=>{let r=document.getElementById(e);r&&(r.textContent=t,n?r.style.color=n:r.style.removeProperty(`color`))};if(!Array.isArray(e)||e.length===0){t(`dieselStatCurrent`,`—`),t(`dieselStatChange`,`—`),t(`dieselStatMin`,`—`),t(`dieselStatMax`,`—`),this.dieselChartInstance&&=(this.dieselChartInstance.destroy(),null);return}let n=e=>a.formatCurrency(e),r=e.map(e=>parseFloat(e.price)||0),i=r[0]||0,o=Math.min(...r),s=Math.max(...r);if(t(`dieselStatCurrent`,`${n(i)} / L`),t(`dieselStatMin`,`${n(o)} / L`),t(`dieselStatMax`,`${n(s)} / L`),e.length>1){let e=r[1]||0,n=i-e,a=e>0?(n/e*100).toFixed(1):`0.0`;n>.004?t(`dieselStatChange`,`▲ +Rs. ${n.toFixed(2)} (+${a}%)`,`#dc2626`):n<-.004?t(`dieselStatChange`,`▼ -Rs. ${Math.abs(n).toFixed(2)} (${a}%)`,`#059669`):t(`dieselStatChange`,`No change (0.0%)`,``)}else t(`dieselStatChange`,`Initial Rate`,``);let c=document.getElementById(`trpDieselPriceChart`);if(!c||window.Chart===void 0)return;let l=[...e].reverse(),u=l.map(e=>e.date_formatted||e.date||`#${e.id}`),d=l.map(e=>parseFloat(e.price)||0),f=d.map((e,t)=>{if(t===0)return`#1677ff`;let n=d[t-1];return e>n+.004?`#ef4444`:e<n-.004?`#10b981`:`#1677ff`}),p=document.documentElement.getAttribute(`data-theme`)===`dark`,m=p?`rgba(148, 163, 184, 0.14)`:`rgba(148, 163, 184, 0.22)`,h=p?`#94a3b8`:`#64748b`,g=c.getContext(`2d`),_=g.createLinearGradient(0,0,0,240);_.addColorStop(0,`rgba(22, 119, 255, 0.24)`),_.addColorStop(1,`rgba(22, 119, 255, 0.01)`),this.dieselChartInstance&&=(this.dieselChartInstance.destroy(),null),this.dieselChartInstance=new window.Chart(g,{type:`line`,data:{labels:u,datasets:[{label:`Diesel Price (Rs. / L)`,data:d,borderColor:`#1677ff`,backgroundColor:_,borderWidth:2.5,fill:!0,tension:0,pointStyle:`rect`,pointBackgroundColor:f,pointBorderColor:p?`#0f172a`:`#ffffff`,pointBorderWidth:2,pointRadius:5,pointHoverRadius:7}]},options:{responsive:!0,maintainAspectRatio:!1,interaction:{mode:`index`,intersect:!1},plugins:{legend:{display:!1},tooltip:{backgroundColor:p?`#1e293b`:`#0f172a`,titleColor:`#f8fafc`,bodyColor:`#e2e8f0`,padding:11,cornerRadius:9,callbacks:{title:e=>{let t=e[0]?.dataIndex??0,n=l[t];return n?`${n.date_formatted} (#DSL-${String(n.id).padStart(3,`0`)})`:``},label:e=>{let t=e.dataIndex,n=Number(e.raw||0),r=[`Rate: Rs. ${n.toFixed(2)} / L`];if(t>0){let e=d[t-1],i=n-e,a=e>0?(i/e*100).toFixed(1):`0.0`;i>.004?r.push(`Change: ▲ +Rs. ${i.toFixed(2)} (+${a}%)`):i<-.004?r.push(`Change: ▼ -Rs. ${Math.abs(i).toFixed(2)} (${a}%)`):r.push(`Change: No change`)}else r.push(`Change: Initial recorded rate`);let i=l[t];return i&&r.push(`Trips at rate: ${i.transports_count??0}`),r}}}},scales:{x:{grid:{display:!1},ticks:{color:h,font:{size:11,weight:`600`}}},y:{grid:{color:m},ticks:{color:h,font:{size:11,weight:`600`},callback:e=>`Rs. ${e}`}}}}})}},p=class{static buildServiceTypePill(e){return`<span class="trp-svc-pill ok"><i class="fa-solid fa-wrench"></i> ${(e=>a.escapeHtml(e))(e.service_type||`Full Service`)}</span>`}static buildHealthPill(e){let t=Number(e.remaining_km??0);return e.is_latest_for_truck?t<=0?`<span class="trp-svc-pill overdue"><i class="fa-solid fa-triangle-exclamation"></i> Overdue by ${Math.abs(t).toLocaleString()} km</span>`:t<=500?`<span class="trp-svc-pill due_soon"><i class="fa-solid fa-bell"></i> Due in ${t.toLocaleString()} km</span>`:`<span class="trp-svc-pill ok"><i class="fa-solid fa-shield-heart"></i> ${t.toLocaleString()} km left</span>`:`<span class="trp-svc-pill past"><i class="fa-solid fa-check"></i> Completed Cycle</span>`}static buildServiceRow(e){let t=e=>a.escapeHtml(e);return`
      <tr>
        <td style="font-family: monospace; font-weight: 700; color: #d97706;">
          ${t(e.service_code)}
        </td>
        <td>
          <span class="trp-plate-badge" data-action="view-vehicle" data-vehicle-id="${e.truck_id}" style="cursor: pointer;">
            <i class="fa-solid fa-truck"></i> ${t(e.truck_register)}
          </span>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${t(e.truck_model)}</div>
        </td>
        <td style="font-weight: 600;">${t(e.date_formatted)}</td>
        <td style="font-family: monospace; font-weight: 700;">
          ${Number(e.service_at||0).toLocaleString()} km
        </td>
        <td>
          <div style="font-family: monospace; font-weight: 800; color: var(--text);">
            ${Number(e.next_service||0).toLocaleString()} km
          </div>
          <div style="font-size: 10.5px; color: var(--text-muted);">
            Interval: +${Number(e.interval_km||0).toLocaleString()} km
          </div>
        </td>
        <td>${this.buildServiceTypePill(e)}</td>
        <td class="text-right">
          <div class="trp-actions">
            <button type="button" class="trp-btn-icon" data-action="filter-vehicle-history" data-vehicle-id="${e.truck_id}" title="Filter history to this vehicle">
              <i class="fa-solid fa-filter"></i>
            </button>
            <button type="button" class="trp-btn-icon" data-action="open-service-modal" data-vehicle-id="${e.truck_id}" title="Log new service for this vehicle">
              <i class="fa-solid fa-screwdriver-wrench"></i>
            </button>
            <button type="button" class="trp-btn-icon danger" data-action="delete-service" data-service-id="${e.id}" title="Delete service record">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `}static resolveStateCssClass(e){return e===`On Trip`?`ontrip`:e===`Maintenance`?`maintenance`:`available`}static buildCurrentFleetStatusRow(e,t=!1){let n=e=>a.escapeHtml(e),r=this.resolveStateCssClass(e.status),i=e.status===`On Trip`?`<button type="button" class="trp-btn-icon" data-action="view-vehicle" data-vehicle-id="${e.id}" title="Vehicle is currently On Trip — view details">
             <i class="fa-solid fa-eye"></i>
           </button>`:e.status===`Maintenance`?`<button type="button" class="trp-btn-icon ready" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Available" title="Return vehicle from Maintenance to Available">
               <i class="fa-solid fa-circle-check"></i> Mark Ready
             </button>`:`<button type="button" class="trp-btn-icon maint" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Maintenance" title="Put vehicle into Maintenance">
               <i class="fa-solid fa-screwdriver-wrench"></i> Maintenance
             </button>`;return`
      <tr class="trp-status-veh-row ${t?`is-selected`:``}" data-status-vehicle-id="${e.id}" title="Click to view status history for ${n(e.register)}">
        <td style="font-weight: 700; color: var(--text);">
          ${n(e.model_name)}
        </td>
        <td>
          <span class="trp-plate-badge">
            <i class="fa-solid fa-truck"></i> ${n(e.register)}
          </span>
        </td>
        <td>
          <span class="trp-status-pill ${r}">${n(e.status)}</span>
        </td>
        <td class="text-right">
          <div class="trp-actions">
            ${i}
          </div>
        </td>
      </tr>
    `}static buildStatusHistoryRow(e){let t=e=>a.escapeHtml(e);return`
      <tr>
        <td>
          <span class="trp-status-pill ${this.resolveStateCssClass(e.status)}">${t(e.status)}</span>
        </td>
        <td style="font-weight: 600; font-size: 12px;">
          ${t(e.change_at_formatted)}
        </td>
      </tr>
    `}},m=class{render(e={},t={}){let n=document.getElementById(`trpServiceHistoryTbody`),r=document.getElementById(`trpCurrentFleetStatusTbody`),i=document.getElementById(`trpStatusHistoryTbody`),o=document.getElementById(`trpServiceHistoryCount`),s=document.getElementById(`trpCurrentFleetCount`),c=document.getElementById(`trpStatusHistoryCount`),l=document.getElementById(`trpStatusHistoryTitle`),u=document.getElementById(`trpStatusHistorySubtitle`),d=document.getElementById(`trpSelectedHistoryVehicleBanner`),f=(t.search||``).trim().toLowerCase(),m=t.vehicleId||`ALL`,h=e.service_history||[],g=e.status_history||[],_=e.vehicles||[],v=h.filter(e=>!(m!==`ALL`&&Number(e.truck_id)!==Number(m)||f&&!`${e.service_code} ${e.truck_register} ${e.truck_model} ${e.date_formatted} ${e.service_type||``} ${e.health_status}`.toLowerCase().includes(f))),y=g.filter(e=>!(m!==`ALL`&&Number(e.truck_id)!==Number(m)||f&&!`${e.truck_register} ${e.truck_model} ${e.status} ${e.change_at_formatted}`.toLowerCase().includes(f))),b=_.filter(e=>!(f&&!`${e.register} ${e.model_name} ${e.status}`.toLowerCase().includes(f))),x=m===`ALL`?null:_.find(e=>Number(e.id)===Number(m))||null;if(o&&(o.textContent=String(v.length)),s&&(s.textContent=String(b.length)),c&&(c.textContent=x?String(y.length):`0`),(l||u)&&(x?(l&&(l.innerHTML=`<i class="fa-solid fa-clock-rotate-left" style="color: #1677ff;"></i> ${a.escapeHtml(x.model_name)} <span class="trp-plate-badge" style="margin-left: 4px;"><i class="fa-solid fa-truck"></i> ${a.escapeHtml(x.register)}</span>`),u&&(u.textContent=`Showing ${y.length} status transition(s). Click the row again to clear.`)):(l&&(l.innerHTML=`<i class="fa-solid fa-clock-rotate-left" style="color: #1677ff;"></i> Fleet Status History`),u&&(u.textContent=`Select a vehicle on the left to view its status transition history.`))),d){if(m!==`ALL`){let e=_.find(e=>Number(e.id)===Number(m));if(e){let t=e=>a.escapeHtml(e),n=p.resolveStateCssClass(e.status),r=e.status===`On Trip`?``:e.status===`Maintenance`?`<button type="button" class="ant-btn ant-btn-default ant-btn-sm" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Available" style="color: #059669; border-color: #10b981;">
                     <i class="fa-solid fa-circle-check"></i> Mark Available
                   </button>`:`<button type="button" class="ant-btn ant-btn-default ant-btn-sm" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Maintenance" style="color: #d97706; border-color: #f59e0b;">
                     <i class="fa-solid fa-screwdriver-wrench"></i> Put in Maintenance
                   </button>`;d.style.display=`flex`,d.innerHTML=`
            <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
              <span class="trp-plate-badge"><i class="fa-solid fa-truck"></i> ${t(e.register)}</span>
              <strong>${t(e.model_name)}</strong>
              <span class="trp-status-pill ${n}">${t(e.status)}</span>
              <span style="font-size: 12px; color: var(--text-muted);">
                Odometer: <strong style="font-family: monospace; color: var(--text);">${Number(e.current_km||0).toLocaleString()} km</strong>
                ${e.next_service_km?` • Next Service: <strong style="font-family: monospace; color: var(--text);">${Number(e.next_service_km).toLocaleString()} km</strong>`:``}
              </span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              ${r}
              <button type="button" class="ant-btn ant-btn-primary ant-btn-sm" data-action="open-service-modal" data-vehicle-id="${e.id}">
                <i class="fa-solid fa-plus"></i> Log Service for ${t(e.register)}
              </button>
            </div>
          `}else d.style.display=`none`}else d.style.display=`none`}n&&(n.innerHTML=v.length===0?`
          <tr>
            <td colspan="7" class="trp-empty-row">
              No service history records match this filter. Click <strong>"Log Vehicle Service"</strong> to add one.
            </td>
          </tr>
        `:v.map(e=>p.buildServiceRow(e)).join(``)),r&&(r.innerHTML=b.length===0?`
          <tr>
            <td colspan="4" class="trp-empty-row">
              No fleet vehicles match this filter.
            </td>
          </tr>
        `:b.map(e=>p.buildCurrentFleetStatusRow(e,m!==`ALL`&&Number(e.id)===Number(m))).join(``)),i&&(i.innerHTML=x?y.length===0?`
          <tr>
            <td colspan="2" class="trp-empty-row">
              No status transitions recorded for this vehicle yet.
            </td>
          </tr>
        `:y.map(e=>p.buildStatusHistoryRow(e)).join(``):`
          <tr>
            <td colspan="2" class="trp-empty-row">
              Click any vehicle on the left to load its Fleet Status History.
            </td>
          </tr>
        `)}},h=class{constructor(){this.isSubtabBound=!1,this.bindSubtabs()}bindSubtabs(){this.isSubtabBound||(this.isSubtabBound=!0,document.addEventListener(`click`,e=>{let t=e.target.closest(`[data-veh-modal-tab]`);if(!t)return;let n=document.getElementById(`modalViewVehicleBody`);if(!n||!n.contains(t))return;let r=t.getAttribute(`data-veh-modal-tab`);n.querySelectorAll(`[data-veh-modal-tab]`).forEach(e=>{e.classList.toggle(`active`,e===t)}),n.querySelectorAll(`[data-veh-modal-pane]`).forEach(e=>{e.style.display=e.getAttribute(`data-veh-modal-pane`)===r?`block`:`none`})}))}open(e,t=[],n=[],r=[]){let i=document.getElementById(`viewVehicleHeaderPlate`),o=document.getElementById(`modalViewVehicleBody`),c=document.getElementById(`modalViewVehicleFooter`);if(!e||!o)return;let l=e=>a.escapeHtml(e),u=e=>a.formatQty(e),d=e=>a.formatCurrency(e);i&&(i.textContent=`${e.register} — ${e.model_name}`);let f=Number(e.id),m=(t||[]).filter(e=>Number(e.truck_id)===f),h=(n||[]).filter(e=>Number(e.truck_id)===f),g=(r||[]).filter(e=>Number(e.truck_id)===f),_=s.resolveStateKey(e),v=_===`ontrip`,y=h.length===0?`<div style="padding: 20px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border); border-radius: 10px;">
             No service records logged for this vehicle yet.
           </div>`:`<div class="trp-table-wrap" style="border: 1px solid var(--border); border-radius: 10px; max-height: 230px; overflow-y: auto;">
             <table class="trp-table">
               <thead>
                 <tr>
                   <th>Service #</th>
                   <th>Service Date</th>
                   <th>Serviced At</th>
                   <th>Next Service Due</th>
                   <th>Service Type</th>
                 </tr>
               </thead>
               <tbody>
                 ${h.map(e=>`
                   <tr>
                     <td style="font-family: monospace; font-weight: 700; color: #d97706;">${l(e.service_code)}</td>
                     <td style="font-weight: 600;">${l(e.date_formatted)}</td>
                     <td style="font-family: monospace;">${Number(e.service_at||0).toLocaleString()} km</td>
                     <td style="font-family: monospace; font-weight: 800;">${Number(e.next_service||0).toLocaleString()} km</td>
                     <td>${p.buildServiceTypePill(e)}</td>
                   </tr>
                 `).join(``)}
               </tbody>
             </table>
           </div>`,b=g.length===0?`<div style="padding: 20px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border); border-radius: 10px;">
             No status transitions recorded for this vehicle yet.
           </div>`:`<div class="trp-table-wrap" style="border: 1px solid var(--border); border-radius: 10px; max-height: 230px; overflow-y: auto;">
             <table class="trp-table">
               <thead>
                 <tr>
                   <th>Fleet State</th>
                   <th>Changed At</th>
                   <th>State Role</th>
                 </tr>
               </thead>
               <tbody>
                 ${g.map(e=>`
                       <tr>
                         <td><span class="trp-status-pill ${p.resolveStateCssClass(e.status)}">${l(e.status)}</span></td>
                         <td style="font-weight: 600;">${l(e.change_at_formatted)}</td>
                         <td>${e.is_current_state?`<span class="trp-svc-pill ok"><i class="fa-solid fa-circle-dot"></i> Current Active State</span>`:`<span class="trp-svc-pill past">Previous Transition</span>`}</td>
                       </tr>
                     `).join(``)}
               </tbody>
             </table>
           </div>`,x=m.length===0?`<div style="padding: 20px; text-align: center; color: var(--text-muted); border: 1px dashed var(--border); border-radius: 10px;">
             No transport dispatches logged for this vehicle yet.
           </div>`:`<div class="trp-table-wrap" style="border: 1px solid var(--border); border-radius: 10px; max-height: 230px; overflow-y: auto;">
             <table class="trp-table">
               <thead>
                 <tr>
                   <th>Trip #</th>
                   <th>Date</th>
                   <th>Driver</th>
                   <th>Destination</th>
                   <th>Distance</th>
                   <th>Diesel &amp; Cost</th>
                   <th>Status</th>
                 </tr>
               </thead>
               <tbody>
                 ${m.map(e=>`
                   <tr>
                     <td style="font-family: monospace; font-weight: 700; color: #1677ff;">${l(e.trip_code)}</td>
                     <td>${l(e.start_formatted)}</td>
                     <td style="font-weight: 600;">${l(e.driver_name)}</td>
                     <td>${l(e.destination)}</td>
                     <td style="font-family: monospace;">${e.is_completed?`${Number(e.distance_km||0).toLocaleString()} km`:`In Transit`}</td>
                     <td>${e.is_completed?`<strong>${u(e.diesel_liters||0)} L</strong> (${d(e.diesel_cost||0)})`:`—`}</td>
                     <td><span class="trp-status-pill ${e.is_completed?`completed`:`transit`}">${l(e.status)}</span></td>
                   </tr>
                 `).join(``)}
               </tbody>
             </table>
           </div>`;o.innerHTML=`
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding: 14px 16px; border-radius: 11px; background: var(--surface-2); border: 1px solid var(--border);">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span class="trp-plate-badge" style="font-size: 14px; padding: 5px 12px;"><i class="fa-solid fa-truck"></i> ${l(e.register)}</span>
          <div>
            <div style="font-weight: 800; font-size: 14.5px; color: var(--text);">${l(e.model_name)}</div>
            <div style="font-size: 11.5px; color: var(--text-muted);">Code: ${l(e.vehicle_code)} • Default Driver: <strong>${l(e.default_driver_name||`Unassigned`)}</strong></div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          ${s.buildNextServiceSummary(e)}
          <span class="trp-status-pill ${_}">${l(e.status)}</span>
        </div>
      </div>

      <div class="trp-vehicle-detail-stats">
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Odometer</span>
          <strong class="val" style="font-family: monospace;">${Number(e.current_km||0).toLocaleString()} km</strong>
        </div>
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Next Service Due</span>
          <strong class="val" style="font-family: monospace; color: #d97706;">${e.next_service_km?`${Number(e.next_service_km).toLocaleString()} km`:`—`}</strong>
        </div>
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Total Trips &amp; Distance</span>
          <strong class="val">${e.trips_count} (${Number(e.total_km||0).toLocaleString()} km)</strong>
        </div>
        <div class="trp-vehicle-metric-box">
          <span class="lbl">Total Diesel Used</span>
          <strong class="val" style="color: #059669;">${u(e.total_diesel_liters||0)} L (${d(e.total_diesel_cost||0)})</strong>
        </div>
      </div>

      <div class="trp-modal-subtabs" role="tablist">
        <button type="button" class="trp-modal-subtab-btn active" data-veh-modal-tab="services">
          <i class="fa-solid fa-screwdriver-wrench"></i> Service History (${h.length})
        </button>
        <button type="button" class="trp-modal-subtab-btn" data-veh-modal-tab="states">
          <i class="fa-solid fa-clock-rotate-left"></i> Status History (${g.length})
        </button>
        <button type="button" class="trp-modal-subtab-btn" data-veh-modal-tab="trips">
          <i class="fa-solid fa-route"></i> Transport Trips (${m.length})
        </button>
      </div>

      <div data-veh-modal-pane="services">
        ${y}
      </div>
      <div data-veh-modal-pane="states" style="display: none;">
        ${b}
      </div>
      <div data-veh-modal-pane="trips" style="display: none;">
        ${x}
      </div>
    `,c&&(c.innerHTML=`
        <button type="button" class="ant-btn ant-btn-default" data-close-trp-modal="modalTrpViewVehicle">Close</button>
        ${v?``:_===`maintenance`?`<button type="button" class="ant-btn ant-btn-default" style="color: #059669; border-color: #10b981;" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Available">
               <i class="fa-solid fa-circle-check"></i> Mark Available
             </button>`:`<button type="button" class="ant-btn ant-btn-default" style="color: #d97706; border-color: #f59e0b;" data-action="toggle-maintenance" data-vehicle-id="${e.id}" data-target-status="Maintenance">
               <i class="fa-solid fa-screwdriver-wrench"></i> Move to Maintenance
             </button>`}
        <button type="button" class="ant-btn ant-btn-secondary" data-action="open-service-modal" data-vehicle-id="${e.id}">
          <i class="fa-solid fa-clipboard-list"></i> Log Service
        </button>
        <button type="button" class="ant-btn ant-btn-default" data-action="edit-vehicle" data-vehicle-id="${e.id}">
          <i class="fa-solid fa-pen"></i> Edit
        </button>
        ${_===`available`?`<button type="button" class="ant-btn ant-btn-primary" data-action="dispatch-this-vehicle" data-vehicle-id="${e.id}">
                 <i class="fa-solid fa-paper-plane"></i> Dispatch Vehicle
               </button>`:``}
      `),document.getElementById(`modalTrpViewVehicle`)?.classList.add(`open`)}},g=class{constructor({getState:e,dataService:t,onMutated:n,showToast:r}){this.getState=e,this.dataService=t,this.onMutated=n,this.showToast=r,this.costManuallyEdited=!1,this.bindEvents()}escapeHtml(e){return e==null?``:String(e).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#039;`)}nowLocalDatetime(){let e=new Date,t=e=>String(e).padStart(2,`0`);return`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}T${t(e.getHours())}:${t(e.getMinutes())}`}todayDateString(){let e=new Date,t=e=>String(e).padStart(2,`0`);return`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}`}openModal(e){document.getElementById(e)?.classList.add(`open`)}closeModal(e){document.getElementById(e)?.classList.remove(`open`)}closeAll(){document.querySelectorAll(`.trp-modal-overlay.open`).forEach(e=>e.classList.remove(`open`))}showError(e,t){let n=document.getElementById(e);if(!n)return;let r=t?.message||`Please check your inputs and try again.`;if(t?.errors&&typeof t.errors==`object`){let e=Object.keys(t.errors)[0];e&&Array.isArray(t.errors[e])&&t.errors[e][0]&&(r=t.errors[e][0])}n.textContent=r,n.style.display=`block`}clearError(e){let t=document.getElementById(e);t&&(t.textContent=``,t.style.display=`none`)}buildStaffOptionsHtml(e=null,t=`-- Choose Driver --`){let n=this.getState(),r=[...Array.isArray(n.all_staff)&&n.all_staff.length>0?n.all_staff:n.drivers||[]].sort((e,t)=>e.is_driver_role===t.is_driver_role?String(e.full_name||``).localeCompare(String(t.full_name||``)):e.is_driver_role?-1:1);return`<option value="">${this.escapeHtml(t)}</option>`+r.map(t=>{let n=t.is_on_trip?` [On Trip: ${t.active_trip_truck||`Active`}]`:``,r=t.staff_type?` (${t.staff_type})`:``,i=e&&Number(e)===Number(t.id)?`selected`:``;return`<option value="${t.id}" ${i}>${this.escapeHtml(t.full_name)}${this.escapeHtml(r)}${this.escapeHtml(n)}</option>`}).join(``)}buildDieselOptionsHtml(e=null){let t=this.getState(),n=t.diesel_prices||[];if(n.length===0){let e=t.kpi?.current_diesel_rate||286;return`<option value="" data-rate="${e}">Rs. ${Number(e).toFixed(2)} / L (Default)</option>`}return n.map((t,n)=>{let r=e?Number(e)===Number(t.id):n===0;return`<option value="${t.id}" data-rate="${t.price}" ${r?`selected`:``}>Rs. ${Number(t.price).toFixed(2)} / L (${this.escapeHtml(t.date_formatted)}${n===0?` - Current`:``})</option>`}).join(``)}bindEvents(){document.querySelectorAll(`[data-close-trp-modal]`).forEach(e=>{e.addEventListener(`click`,()=>{this.closeModal(e.getAttribute(`data-close-trp-modal`))})}),document.querySelectorAll(`.trp-modal-overlay`).forEach(e=>{e.addEventListener(`click`,t=>{t.target===e&&e.classList.remove(`open`)})}),document.getElementById(`btnToggleNewModelInput`)?.addEventListener(`click`,()=>{let e=document.getElementById(`trpNewModelWrap`),t=document.getElementById(`trpNewModelName`);if(!e)return;let n=e.style.display===`none`;e.style.display=n?`block`:`none`,n?t?.focus():t&&(t.value=``)}),document.getElementById(`btnQuickNewDriverFromAssign`)?.addEventListener(`click`,()=>{this.closeModal(`modalTrpAssignDriver`),this.openAddDriverModal()}),document.getElementById(`btnQuickNewDriverFromDispatch`)?.addEventListener(`click`,()=>{this.closeModal(`modalTrpStartDispatch`),this.openAddDriverModal()}),document.getElementById(`trpDispatchVehicleSelect`)?.addEventListener(`change`,e=>{let t=Number(e.target.value),n=(this.getState().vehicles||[]).find(e=>Number(e.id)===t);if(!n)return;let r=document.getElementById(`trpDispatchStartKm`);r&&(r.value=String(n.current_km||0));let i=document.getElementById(`trpDispatchDriverSelect`);i&&n.default_staff_id&&(i.value=String(n.default_staff_id))}),document.getElementById(`trpCompleteEndKm`)?.addEventListener(`input`,()=>this.recalculateCompletionSummary()),document.getElementById(`trpCompleteDieselLiters`)?.addEventListener(`input`,()=>{this.costManuallyEdited=!1,this.recalculateCompletionSummary()}),document.getElementById(`trpCompleteDieselRateSelect`)?.addEventListener(`change`,()=>{this.costManuallyEdited=!1,this.recalculateCompletionSummary()}),document.getElementById(`trpCompleteDieselCostOverride`)?.addEventListener(`input`,()=>{this.costManuallyEdited=!0}),document.getElementById(`btnEstimateDieselLiters`)?.addEventListener(`click`,()=>{let e=parseInt(document.getElementById(`completeTripStartKm`)?.value||`0`,10),t=parseInt(document.getElementById(`trpCompleteEndKm`)?.value||`0`,10),n=Math.max(0,t-e);if(n<=0){this.showToast(`Enter a closing odometer greater than starting km first.`,`warning`);return}let r=parseFloat(document.getElementById(`completeTripExpectedEff`)?.value||`0`)||9,i=Number((n/r).toFixed(3)),a=document.getElementById(`trpCompleteDieselLiters`);a&&(a.value=String(i),this.costManuallyEdited=!1,this.recalculateCompletionSummary())}),document.getElementById(`formTrpVehicle`)?.addEventListener(`submit`,e=>{e.preventDefault(),this.submitVehicleForm()}),document.getElementById(`formTrpAssignDriver`)?.addEventListener(`submit`,e=>{e.preventDefault(),this.submitAssignDriverForm()}),document.getElementById(`formTrpStartDispatch`)?.addEventListener(`submit`,e=>{e.preventDefault(),this.submitStartDispatchForm()}),document.getElementById(`formTrpCompleteTrip`)?.addEventListener(`submit`,e=>{e.preventDefault(),this.submitCompleteTripForm()}),document.getElementById(`formTrpDieselPrice`)?.addEventListener(`submit`,e=>{e.preventDefault(),this.submitDieselPriceForm()}),document.getElementById(`formTrpAddDriver`)?.addEventListener(`submit`,e=>{e.preventDefault(),this.submitAddDriverForm()}),document.getElementById(`trpServiceVehicleSelect`)?.addEventListener(`change`,e=>{this.syncServiceModalVehicleSelection(Number(e.target.value))}),document.getElementById(`trpServiceAtKm`)?.addEventListener(`input`,()=>{let e=parseInt(document.getElementById(`trpServiceAtKm`)?.value||`0`,10),t=document.getElementById(`trpNextServiceKm`);t&&!this.nextServiceManuallyEdited&&!isNaN(e)&&(t.value=String(e+(this.serviceIntervalStep||5e3)))}),document.getElementById(`trpNextServiceKm`)?.addEventListener(`input`,()=>{this.nextServiceManuallyEdited=!0}),document.querySelectorAll(`[data-svc-interval]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=parseInt(e.getAttribute(`data-svc-interval`)||`5000`,10)||5e3;this.serviceIntervalStep=t,this.nextServiceManuallyEdited=!1;let n=parseInt(document.getElementById(`trpServiceAtKm`)?.value||`0`,10)||0,r=document.getElementById(`trpNextServiceKm`);r&&(r.value=String(n+t))})}),document.getElementById(`formTrpAddService`)?.addEventListener(`submit`,e=>{e.preventDefault(),this.submitAddServiceForm()})}openVehicleModal(e=null){this.clearError(`trpVehicleError`);let t=this.getState(),n=document.getElementById(`modalTrpVehicleTitle`),r=document.getElementById(`btnSubmitTrpVehicleLabel`),i=document.getElementById(`trpVehicleId`),a=document.getElementById(`trpVehicleRegister`),o=document.getElementById(`trpVehicleStatus`),s=document.getElementById(`trpVehicleModelSelect`),c=document.getElementById(`trpNewModelWrap`),l=document.getElementById(`trpNewModelName`),u=document.getElementById(`trpVehicleDriverSelect`),d=document.getElementById(`trpVehicleCurrentKm`),f=document.getElementById(`trpVehicleEfficiency`);if(c&&(c.style.display=`none`),l&&(l.value=``),s&&(s.innerHTML=`<option value="">-- Select Vehicle Model --</option>`+(t.models||[]).map(t=>`<option value="${t.id}" ${e&&Number(e.model_id)===Number(t.id)?`selected`:``}>${this.escapeHtml(t.name)}</option>`).join(``)),u){let t=!(!e||e.status!==`On Trip`&&!e.active_trip_id);u.innerHTML=this.buildStaffOptionsHtml(e?.default_staff_id||null,`-- No Default Driver Assigned --`),u.disabled=t,u.title=t?`Cannot change default driver while vehicle is On Trip`:``}e?(n&&(n.innerHTML=`<i class="fa-solid fa-pen-to-square" style="color: #1677ff;"></i> Edit Vehicle — ${this.escapeHtml(e.register)}`),r&&(r.textContent=`Update Vehicle`),i&&(i.value=String(e.id)),a&&(a.value=e.register||``),o&&(o.value=e.status===`Maintenance`?`Maintenance`:`Available`),d&&(d.value=String(e.current_km||0)),f&&(f.value=e.fuel_efficiency?String(e.fuel_efficiency):``)):(n&&(n.innerHTML=`<i class="fa-solid fa-truck-medical" style="color: #1677ff;"></i> Add Fleet Vehicle`),r&&(r.textContent=`Save Vehicle`),i&&(i.value=``),a&&(a.value=``),o&&(o.value=`Available`),d&&(d.value=`0`),f&&(f.value=``)),this.openModal(`modalTrpVehicle`)}async submitVehicleForm(){this.clearError(`trpVehicleError`);let e=document.getElementById(`trpVehicleId`)?.value,t=document.getElementById(`trpNewModelName`)?.value.trim()||``,n=document.getElementById(`trpVehicleModelSelect`)?.value||``;if(!n&&!t){this.showError(`trpVehicleError`,{message:`Please select a vehicle model or enter a new model name.`});return}let r={register:document.getElementById(`trpVehicleRegister`)?.value.trim().toUpperCase(),model_id:n?Number(n):null,new_model_name:t||null,default_staff_id:document.getElementById(`trpVehicleDriverSelect`)?.value?Number(document.getElementById(`trpVehicleDriverSelect`).value):null,current_km:parseInt(document.getElementById(`trpVehicleCurrentKm`)?.value||`0`,10)||0,fuel_efficiency:document.getElementById(`trpVehicleEfficiency`)?.value?parseFloat(document.getElementById(`trpVehicleEfficiency`).value):null,status:document.getElementById(`trpVehicleStatus`)?.value||`Available`},i=document.getElementById(`btnSubmitTrpVehicle`);i&&(i.disabled=!0);try{let t=e?await this.dataService.updateVehicle(Number(e),r):await this.dataService.createVehicle(r);this.closeModal(`modalTrpVehicle`),this.showToast(t?.message||`Vehicle saved successfully.`),await this.onMutated()}catch(e){this.showError(`trpVehicleError`,e)}finally{i&&(i.disabled=!1)}}openAssignDriverModal({mode:e=`vehicle`,vehicle:t=null,trip:n=null}){this.clearError(`trpAssignDriverError`);let r=document.getElementById(`assignDriverMode`),i=document.getElementById(`assignDriverTargetId`),a=document.getElementById(`modalAssignDriverTitle`),o=document.getElementById(`assignDriverVehicleSummary`),s=document.getElementById(`trpAssignDriverSelect`),c=document.getElementById(`assignDriverActiveTripWrap`);e===`trip`&&n?(r&&(r.value=`trip`),i&&(i.value=String(n.id)),a&&(a.innerHTML=`<i class="fa-solid fa-user-pen" style="color: #0284c7;"></i> Change Driver on Active Trip`),o&&(o.innerHTML=`<strong>${this.escapeHtml(n.trip_code)}</strong> • Vehicle: <strong>${this.escapeHtml(n.truck_register)}</strong> (${this.escapeHtml(n.truck_model)})<br><span style="color: var(--text-muted);">Route: ${this.escapeHtml(n.destination||`Active Delivery`)}</span>`),s&&(s.innerHTML=this.buildStaffOptionsHtml(n.staff_id,`-- Select Driver --`)),c&&(c.style.display=`none`)):t&&(r&&(r.value=`vehicle`),i&&(i.value=String(t.id)),a&&(a.innerHTML=`<i class="fa-solid fa-id-badge" style="color: #0284c7;"></i> Assign Default Driver to Vehicle`),o&&(o.innerHTML=`Vehicle: <strong>${this.escapeHtml(t.register)}</strong> • ${this.escapeHtml(t.model_name)}<br><span style="color: var(--text-muted);">Current Odometer: ${Number(t.current_km||0).toLocaleString()} km</span>`),s&&(s.innerHTML=this.buildStaffOptionsHtml(t.default_staff_id,`-- Unassigned (No Default Driver) --`)),c&&(c.style.display=t.active_trip_id?`flex`:`none`)),this.openModal(`modalTrpAssignDriver`)}async submitAssignDriverForm(){this.clearError(`trpAssignDriverError`);let e=document.getElementById(`assignDriverMode`)?.value,t=Number(document.getElementById(`assignDriverTargetId`)?.value),n=document.getElementById(`trpAssignDriverSelect`)?.value,r=n?Number(n):null,i=document.getElementById(`btnSubmitAssignDriver`);if(e===`trip`&&!r)this.showError(`trpAssignDriverError`,{message:`Please select a driver for this active transport trip.`});else{i&&(i.disabled=!0);try{let n;if(e===`trip`)n=await this.dataService.assignTripDriver(t,r);else{let e=!!document.getElementById(`chkApplyDriverToActiveTrip`)?.checked;n=await this.dataService.assignVehicleDriver(t,{staff_id:r,apply_to_active_trip:e})}this.closeModal(`modalTrpAssignDriver`),this.showToast(n?.message||`Driver assignment updated.`),await this.onMutated()}catch(e){this.showError(`trpAssignDriverError`,e)}finally{i&&(i.disabled=!1)}}}openStartDispatchModal(e=null){this.clearError(`trpStartDispatchError`);let t=this.getState(),n=(t.vehicles||[]).filter(e=>e.status===`Available`),r=document.getElementById(`trpDispatchVehicleSelect`),i=document.getElementById(`trpDispatchDriverSelect`),a=document.getElementById(`trpDispatchPrintJobSelect`),o=document.getElementById(`trpDispatchDieselRateSelect`),s=document.getElementById(`trpDispatchStartTime`),c=document.getElementById(`trpDispatchStartKm`),l=document.getElementById(`trpDispatchDestination`),u=document.getElementById(`trpDispatchNotes`);r&&(r.innerHTML=`<option value="">-- Choose Available Vehicle --</option>`+n.map(t=>`<option value="${t.id}" ${e&&Number(e)===Number(t.id)?`selected`:``}>${this.escapeHtml(t.register)} — ${this.escapeHtml(t.model_name)} (${Number(t.current_km||0).toLocaleString()} km)</option>`).join(``)),i&&(i.innerHTML=this.buildStaffOptionsHtml(null,`-- Choose Driver --`)),a&&(a.innerHTML=`<option value="">-- General / Multi-Order Trip --</option>`+(t.deliverable_jobs||[]).map(e=>`<option value="${e.id}">${this.escapeHtml(e.label)}</option>`).join(``)),o&&(o.innerHTML=this.buildDieselOptionsHtml(t.kpi?.current_diesel_id)),s&&(s.value=this.nowLocalDatetime()),l&&(l.value=``),u&&(u.value=``),c&&(c.value=`0`);let d=e||(n[0]?.id??null);d&&r&&(r.value=String(d),r.dispatchEvent(new Event(`change`))),this.openModal(`modalTrpStartDispatch`)}async submitStartDispatchForm(){this.clearError(`trpStartDispatchError`);let e=document.getElementById(`btnSubmitStartDispatch`),t={truck_id:Number(document.getElementById(`trpDispatchVehicleSelect`)?.value||0),staff_id:Number(document.getElementById(`trpDispatchDriverSelect`)?.value||0),destination:document.getElementById(`trpDispatchDestination`)?.value.trim()||``,start:document.getElementById(`trpDispatchStartTime`)?.value||null,start_km:parseInt(document.getElementById(`trpDispatchStartKm`)?.value||`0`,10)||0,print_jobs_id:document.getElementById(`trpDispatchPrintJobSelect`)?.value?Number(document.getElementById(`trpDispatchPrintJobSelect`).value):null,desial_price_id:document.getElementById(`trpDispatchDieselRateSelect`)?.value?Number(document.getElementById(`trpDispatchDieselRateSelect`).value):null,notes:document.getElementById(`trpDispatchNotes`)?.value.trim()||null};if(!t.truck_id)this.showError(`trpStartDispatchError`,{message:`Please select an available vehicle to dispatch.`});else if(!t.staff_id)this.showError(`trpStartDispatchError`,{message:`Please assign a driver for this transport trip.`});else{e&&(e.disabled=!0);try{let e=await this.dataService.startDispatch(t);this.closeModal(`modalTrpStartDispatch`),this.showToast(e?.message||`Vehicle dispatched successfully.`),await this.onMutated()}catch(e){this.showError(`trpStartDispatchError`,e)}finally{e&&(e.disabled=!1)}}}openCompleteTripModal(e){if(!e)return;this.clearError(`trpCompleteTripError`),this.costManuallyEdited=!1,document.getElementById(`completeTripId`).value=String(e.id),document.getElementById(`completeTripStartKm`).value=String(e.start_km||0),document.getElementById(`completeTripExpectedEff`).value=e.truck_efficiency?String(e.truck_efficiency):``;let t=document.getElementById(`completeTripSummaryBanner`);t&&(t.innerHTML=`
        <div style="display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <div>
            <strong>${this.escapeHtml(e.trip_code)}</strong> •
            <span class="trp-plate-badge">${this.escapeHtml(e.truck_register)}</span>
            <span style="margin-left: 6px; font-weight: 600;">Driver: ${this.escapeHtml(e.driver_name)}</span>
          </div>
          <div>
            Start Meter: <strong style="font-family: monospace;">${Number(e.start_km).toLocaleString()} km</strong>
          </div>
        </div>
      `);let n=document.getElementById(`trpCompleteEndTime`),r=document.getElementById(`trpCompleteEndKm`),i=document.getElementById(`trpCompleteDieselLiters`),a=document.getElementById(`trpCompleteDieselRateSelect`),o=document.getElementById(`trpCompleteDieselCostOverride`),s=document.getElementById(`trpCompleteDestination`),c=document.getElementById(`trpCompleteNotes`);a&&(a.innerHTML=this.buildDieselOptionsHtml(e.desial_price_id)),n&&(n.value=e.end||this.nowLocalDatetime()),r&&(r.min=String(e.start_km||0),r.value=e.end_km!==null&&e.end_km!==void 0?String(e.end_km):``),i&&(i.value=e.diesel_liters!==null&&e.diesel_liters!==void 0?String(e.diesel_liters):``),o&&(o.value=e.diesel_cost!==null&&e.diesel_cost!==void 0?String(e.diesel_cost):``),s&&(s.value=e.destination||``),c&&(c.value=e.notes||``),this.recalculateCompletionSummary(),this.openModal(`modalTrpCompleteTrip`)}recalculateCompletionSummary(){let e=parseInt(document.getElementById(`completeTripStartKm`)?.value||`0`,10),t=parseInt(document.getElementById(`trpCompleteEndKm`)?.value||``,10),n=parseFloat(document.getElementById(`trpCompleteDieselLiters`)?.value||`0`)||0,r=document.getElementById(`trpCompleteDieselRateSelect`)?.selectedOptions?.[0],i=parseFloat(r?.getAttribute(`data-rate`)||`286`)||286,a=!isNaN(t)&&t>=e?t-e:0,o=Number((n*i).toFixed(2)),s=a>0&&n>0?(a/n).toFixed(2):null,c=document.getElementById(`calcTripDistanceKm`),l=document.getElementById(`calcTripFuelEconomy`),u=document.getElementById(`calcTripDieselCost`),d=document.getElementById(`trpCompleteDieselCostOverride`);c&&(c.textContent=`${a.toLocaleString()} km`),l&&(l.textContent=s?`${s} km/L`:`— km/L`),u&&(u.textContent=`Rs. ${o.toLocaleString(`en-LK`,{minimumFractionDigits:2,maximumFractionDigits:2})}`),d&&!this.costManuallyEdited&&n>0&&(d.value=o.toFixed(2))}async submitCompleteTripForm(){this.clearError(`trpCompleteTripError`);let e=Number(document.getElementById(`completeTripId`)?.value),t=parseInt(document.getElementById(`completeTripStartKm`)?.value||`0`,10),n=parseInt(document.getElementById(`trpCompleteEndKm`)?.value||`-1`,10),r=parseFloat(document.getElementById(`trpCompleteDieselLiters`)?.value||`-1`);if(isNaN(n)||n<t){this.showError(`trpCompleteTripError`,{message:`Closing odometer must be at least ${t} km.`});return}if(isNaN(r)||r<0){this.showError(`trpCompleteTripError`,{message:`Please enter the diesel consumed in Liters.`});return}let i=document.getElementById(`trpCompleteDieselCostOverride`)?.value,a={end:document.getElementById(`trpCompleteEndTime`)?.value||null,end_km:n,diesel_liters:Number(r.toFixed(3)),diesel_cost:i!==``&&i!==void 0?Number(parseFloat(i).toFixed(2)):null,desial_price_id:document.getElementById(`trpCompleteDieselRateSelect`)?.value?Number(document.getElementById(`trpCompleteDieselRateSelect`).value):null,destination:document.getElementById(`trpCompleteDestination`)?.value.trim()||null,notes:document.getElementById(`trpCompleteNotes`)?.value.trim()||null},o=document.getElementById(`btnSubmitCompleteTrip`);o&&(o.disabled=!0);try{let t=await this.dataService.completeTrip(e,a);this.closeModal(`modalTrpCompleteTrip`),this.showToast(t?.message||`Transport trip completed and diesel recorded.`),await this.onMutated()}catch(e){this.showError(`trpCompleteTripError`,e)}finally{o&&(o.disabled=!1)}}openDieselPriceModal(){this.clearError(`trpDieselPriceError`);let e=this.getState(),t=document.getElementById(`trpDieselPriceInput`),n=document.getElementById(`trpDieselDateInput`);t&&(t.value=String(e.kpi?.current_diesel_rate||286)),n&&(n.value=this.todayDateString()),this.openModal(`modalTrpDieselPrice`)}async submitDieselPriceForm(){this.clearError(`trpDieselPriceError`);let e=document.getElementById(`btnSubmitDieselPrice`),t={price:parseFloat(document.getElementById(`trpDieselPriceInput`)?.value||`0`),add_date:document.getElementById(`trpDieselDateInput`)?.value||null};e&&(e.disabled=!0);try{let e=await this.dataService.addDieselPrice(t);this.closeModal(`modalTrpDieselPrice`),this.showToast(e?.message||`Diesel rate updated.`),await this.onMutated()}catch(e){this.showError(`trpDieselPriceError`,e)}finally{e&&(e.disabled=!1)}}openAddDriverModal(){this.clearError(`trpAddDriverError`);let e=this.getState();document.getElementById(`trpDriverFirstName`).value=``,document.getElementById(`trpDriverLastName`).value=``,document.getElementById(`trpDriverNic`).value=``,document.getElementById(`trpDriverMobile`).value=``,document.getElementById(`trpDriverRole`).value=`Driver`;let t=document.getElementById(`trpDriverAssignVehicle`);t&&(t.innerHTML=`<option value="">-- Do Not Assign Yet --</option>`+(e.vehicles||[]).map(e=>`<option value="${e.id}">${this.escapeHtml(e.register)} (${this.escapeHtml(e.model_name)})</option>`).join(``)),this.openModal(`modalTrpAddDriver`)}async submitAddDriverForm(){this.clearError(`trpAddDriverError`);let e=document.getElementById(`btnSubmitAddDriver`),t={first_name:document.getElementById(`trpDriverFirstName`)?.value.trim(),last_name:document.getElementById(`trpDriverLastName`)?.value.trim(),nic:document.getElementById(`trpDriverNic`)?.value.trim(),mobile:document.getElementById(`trpDriverMobile`)?.value.trim(),role:document.getElementById(`trpDriverRole`)?.value||`Driver`,assign_truck_id:document.getElementById(`trpDriverAssignVehicle`)?.value?Number(document.getElementById(`trpDriverAssignVehicle`).value):null};e&&(e.disabled=!0);try{let e=await this.dataService.registerDriver(t);this.closeModal(`modalTrpAddDriver`),this.showToast(e?.message||`Driver registered successfully.`),await this.onMutated()}catch(e){this.showError(`trpAddDriverError`,e)}finally{e&&(e.disabled=!1)}}openAddServiceModal(e=null){this.clearError(`trpAddServiceError`),this.nextServiceManuallyEdited=!1,this.serviceIntervalStep=5e3;let t=this.getState(),n=t.vehicles||[],r=t.services_types||[],i=document.getElementById(`trpServiceVehicleSelect`),a=document.getElementById(`trpServiceTypeSelect`),o=document.getElementById(`trpServiceDate`),s=document.getElementById(`trpServiceVehicleStatus`);i&&(i.innerHTML=`<option value="">-- Choose Vehicle --</option>`+n.map(t=>`<option value="${t.id}" ${e&&Number(e)===Number(t.id)?`selected`:``}>${this.escapeHtml(t.register)} — ${this.escapeHtml(t.model_name)} (${Number(t.current_km||0).toLocaleString()} km • ${this.escapeHtml(t.status)})</option>`).join(``)),a&&(a.innerHTML=`<option value="">-- Choose Service Type --</option>`+r.map((e,t)=>`<option value="${e.id}" ${t===0?`selected`:``}>${this.escapeHtml(e.services_type)}</option>`).join(``)),o&&(o.value=this.todayDateString()),s&&(s.value=`Maintenance`);let c=e||(n[0]?.id??null);c&&i?(i.value=String(c),this.syncServiceModalVehicleSelection(Number(c))):this.syncServiceModalVehicleSelection(0),this.openModal(`modalTrpAddService`)}syncServiceModalVehicleSelection(e){let t=(this.getState().vehicles||[]).find(t=>Number(t.id)===Number(e)),n=document.getElementById(`trpServiceVehicleInfoBanner`),r=document.getElementById(`trpServiceAtKm`),i=document.getElementById(`trpNextServiceKm`),a=document.getElementById(`trpServiceVehicleStatus`);if(!t){n&&(n.style.display=`none`),r&&(r.value=``),i&&(i.value=``);return}let o=Number(t.current_km||0),s=t.model_name?.toLowerCase().includes(`bajaj`)?3e3:5e3;if(this.serviceIntervalStep=s,r&&(r.value=String(o)),i&&(i.value=String(o+s)),a){let e=t.status===`On Trip`||!!t.active_trip_id;a.disabled=e,e?(a.value=``,a.title=`Vehicle is currently On Trip — status will remain On Trip until trip completes`):(a.value=t.status===`Maintenance`?`Available`:`Maintenance`,a.title=``)}if(n){let e=t.last_service_at?`Last Serviced: <strong>${Number(t.last_service_at).toLocaleString()} km</strong> (${this.escapeHtml(t.last_service_formatted||``)})`:`No previous service record`;n.style.display=`block`,n.innerHTML=`
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <span><strong>${this.escapeHtml(t.register)}</strong> (${this.escapeHtml(t.model_name)}) • Current Status: <strong>${this.escapeHtml(t.status)}</strong></span>
          <span style="font-size: 11.5px; color: var(--text-muted);">${e}</span>
        </div>
      `}}async submitAddServiceForm(){this.clearError(`trpAddServiceError`);let e=document.getElementById(`btnSubmitAddService`),t=Number(document.getElementById(`trpServiceVehicleSelect`)?.value||0),n=Number(document.getElementById(`trpServiceTypeSelect`)?.value||0),r=document.getElementById(`trpServiceDate`)?.value||``,i=parseInt(document.getElementById(`trpServiceAtKm`)?.value||`-1`,10),a=parseInt(document.getElementById(`trpNextServiceKm`)?.value||`-1`,10),o=document.getElementById(`trpServiceVehicleStatus`)?.value||null;if(!t){this.showError(`trpAddServiceError`,{message:`Please select a fleet vehicle.`});return}if(!n){this.showError(`trpAddServiceError`,{message:`Please select a service type.`});return}if(!r){this.showError(`trpAddServiceError`,{message:`Please select the service date.`});return}if(isNaN(i)||i<0){this.showError(`trpAddServiceError`,{message:`Please enter a valid serviced-at odometer reading.`});return}if(isNaN(a)||a<=i){this.showError(`trpAddServiceError`,{message:`Next service odometer must be greater than serviced-at km.`});return}let s={truck_id:t,services_types_id:n,date:r,service_at:i,next_service:a,vehicle_status:o||null};e&&(e.disabled=!0);try{let e=await this.dataService.addServiceHistory(s);this.closeModal(`modalTrpAddService`),this.showToast(e?.message||`Service record saved successfully.`),await this.onMutated()}catch(e){this.showError(`trpAddServiceError`,e)}finally{e&&(e.disabled=!1)}}},_=class{renderKpis(e={}){let t=(e,t)=>{let n=document.getElementById(e);n&&(n.textContent=t)},n=e=>a.formatQty(e),r=e=>a.formatCurrency(e);t(`kpiTotalDispatches`,String(e.total_dispatches??0)),t(`kpiTotalDistanceDesc`,`${Number(e.total_distance_km||0).toLocaleString()} km logged`),t(`kpiInTransit`,String(e.in_transit??0)),t(`kpiDeliveredToday`,String(e.delivered_today??0)),t(`kpiTodayDieselDesc`,`${n(e.today_diesel_liters||0)} L today`),t(`kpiActiveVehicles`,String(e.active_vehicles??0)),t(`kpiAvailableVehiclesDesc`,`${e.available_vehicles??0} Ready • ${e.drivers_count??0} Drivers`),t(`kpiTotalDieselCost`,r(e.total_diesel_cost||0)),t(`kpiTotalDieselLitersDesc`,`${n(e.total_diesel_liters||0)} L Consumed`);let i=document.getElementById(`trpHeaderDieselRate`);i&&(i.textContent=r(e.current_diesel_rate||286))}renderTabBadges(e={}){let t=(e,t)=>{let n=document.getElementById(e);n&&(n.textContent=String(t))};t(`badgeTrpDispatches`,(e.dispatches||[]).length),t(`badgeTrpVehicles`,(e.vehicles||[]).length),t(`badgeTrpDrivers`,(e.drivers||[]).length),t(`badgeTrpDiesel`,(e.diesel_prices||[]).length),t(`badgeTrpMaintenance`,(e.service_history||[]).length)}populateVehicleFilterDropdown(e=[]){let t=e=>a.escapeHtml(e),n=document.getElementById(`trpFilterTripVehicle`);if(n){let r=n.value||`ALL`;n.innerHTML=`<option value="ALL">All Vehicles</option>`+e.map(e=>`<option value="${e.id}" ${String(e.id)===String(r)?`selected`:``}>${t(e.register)} (${t(e.model_name)})</option>`).join(``)}let r=document.getElementById(`trpFilterHistoryVehicle`);if(r){let n=r.value||`ALL`;r.innerHTML=`<option value="ALL">All Vehicles (Fleet-Wide)</option>`+e.map(e=>`<option value="${e.id}" ${String(e.id)===String(n)?`selected`:``}>${t(e.register)} — ${t(e.model_name)} (${t(e.status)})</option>`).join(``)}}},v=class{constructor({root:e,onDieselChartVisible:t}){this.root=e,this.onDieselChartVisible=t,this.root&&this.bind()}bind(){let e=this.root.querySelectorAll(`[data-trp-tab]`);e.forEach(t=>{t.addEventListener(`click`,()=>{let n=t.getAttribute(`data-trp-tab`);e.forEach(e=>e.classList.toggle(`active`,e===t)),this.root.querySelectorAll(`.trp-tab-pane`).forEach(e=>{e.style.display=e.id===n?`block`:`none`,e.classList.toggle(`active`,e.id===n)}),n===`paneTrpDiesel`&&typeof this.onDieselChartVisible==`function`&&this.onDieselChartVisible()})});let t=this.root.querySelectorAll(`[data-diesel-view]`),n=document.getElementById(`trpDieselChartView`),r=document.getElementById(`trpDieselTableView`);t.forEach(e=>{e.addEventListener(`click`,()=>{let i=e.getAttribute(`data-diesel-view`)||`chart`;t.forEach(t=>t.classList.toggle(`active`,t===e)),n&&(n.style.display=i===`chart`?`flex`:`none`),r&&(r.style.display=i===`table`?`block`:`none`),i===`chart`&&typeof this.onDieselChartVisible==`function`&&this.onDieselChartVisible()})});let i=this.root.querySelectorAll(`[data-vehicle-view]`),a=document.getElementById(`trpVehiclesCardsView`),o=document.getElementById(`trpVehiclesTableView`);i.forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-vehicle-view`)||`cards`;i.forEach(t=>t.classList.toggle(`active`,t===e)),a&&(a.style.display=t===`cards`?`grid`:`none`),o&&(o.style.display=t===`table`?`block`:`none`)})}),document.getElementById(`kpiCardActiveVehicles`)?.addEventListener(`click`,()=>{let e=this.root.querySelector(`[data-trp-tab="paneTrpVehicles"]`);e?.click(),e?.scrollIntoView({behavior:`smooth`,block:`nearest`})});let s=this.root.querySelectorAll(`[data-history-view]`),c=document.getElementById(`trpHistorySplitGrid`),l=document.getElementById(`trpServiceHistorySection`),u=document.getElementById(`trpStatusHistorySection`);s.forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-history-view`)||`service`;s.forEach(t=>t.classList.toggle(`active`,t===e)),c&&c.setAttribute(`data-mode`,t),l&&(l.style.display=t===`status`?`none`:`flex`),u&&(u.style.display=t===`service`?`none`:`flex`)})})}activateTab(e){let t=this.root?.querySelector(`[data-trp-tab="${e}"]`);t&&(t.click(),t.scrollIntoView({behavior:`smooth`,block:`nearest`}))}},y=class{constructor(){this.root=document.getElementById(`module-transport`),this.root&&(this.state=window.__INITIAL_TRANSPORT_DATA__||{kpi:{},dispatches:[],vehicles:[],models:[],drivers:[],all_staff:[],diesel_prices:[],service_history:[],status_history:[],deliverable_jobs:[]},this.tripFilters={search:``,status:`ALL`,vehicleId:`ALL`,date:``},this.vehicleFilters={search:``,status:`ALL`},this.historyFilters={search:``,vehicleId:`ALL`},this.driverSearch=``,this.dataService=new i,this.metricsProcess=new _,this.dispatchHandler=new o,this.vehicleHandler=new c,this.driverHandler=new u,this.dieselHandler=new f,this.historyHandler=new m,this.viewVehicleModal=new h,this.modals=new g({getState:()=>this.state,dataService:this.dataService,onMutated:()=>this.refreshData(),showToast:(e,t)=>this.showToast(e,t)}),this.tabNavigationProcess=new v({root:this.root,onDieselChartVisible:()=>{this.dieselHandler.renderStatsAndChart(this.state.diesel_prices||[])}}),this.init())}init(){window.sidebarComponent&&window.sidebarComponent.setActiveRoute(`transport`),this.bindHeaderAndToolbarActions(),this.bindFilters(),this.bindTableActions(),this.renderAll(),window.__INITIAL_TRANSPORT_DATA__||this.refreshData(),n.subscribe([`transport`,`hr`],()=>{this.refreshData()},{key:`admin-transport-live-sync`})}async refreshData(){try{let e=await this.dataService.fetchDashboardData();e&&(this.state=e,this.renderAll())}catch{}}renderAll(){this.metricsProcess.renderKpis(this.state.kpi||{}),this.metricsProcess.renderTabBadges(this.state),this.metricsProcess.populateVehicleFilterDropdown(this.state.vehicles||[]),this.dispatchHandler.render(this.state.dispatches||[],this.tripFilters),this.vehicleHandler.render(this.state.vehicles||[],this.vehicleFilters),this.driverHandler.render(this.state.drivers||[],this.driverSearch),this.dieselHandler.render(this.state.diesel_prices||[]),this.historyHandler.render(this.state,this.historyFilters)}bindHeaderAndToolbarActions(){let e=()=>this.modals.openVehicleModal(null),t=()=>this.modals.openStartDispatchModal(null),n=()=>this.modals.openDieselPriceModal(),r=()=>this.modals.openAddDriverModal(),i=()=>{let e=this.historyFilters.vehicleId===`ALL`?null:Number(this.historyFilters.vehicleId);this.modals.openAddServiceModal(e)};document.getElementById(`btnOpenAddVehicleModal`)?.addEventListener(`click`,e),document.getElementById(`btnToolbarAddVehicle`)?.addEventListener(`click`,e),document.getElementById(`btnOpenStartDispatchModal`)?.addEventListener(`click`,t),document.getElementById(`btnToolbarStartDispatch`)?.addEventListener(`click`,t),document.getElementById(`btnOpenDieselModal`)?.addEventListener(`click`,n),document.getElementById(`btnToolbarUpdateDiesel`)?.addEventListener(`click`,n),document.getElementById(`btnOpenAddDriverModal`)?.addEventListener(`click`,r),document.getElementById(`btnToolbarAddDriver`)?.addEventListener(`click`,r),document.getElementById(`btnOpenAddServiceModal`)?.addEventListener(`click`,i),document.getElementById(`btnToolbarAddService`)?.addEventListener(`click`,i),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&this.modals.closeAll()})}bindFilters(){document.getElementById(`trpSearchDispatches`)?.addEventListener(`input`,e=>{this.tripFilters.search=e.target.value,this.dispatchHandler.render(this.state.dispatches||[],this.tripFilters)}),document.getElementById(`trpFilterTripStatus`)?.addEventListener(`change`,e=>{this.tripFilters.status=e.target.value,this.dispatchHandler.render(this.state.dispatches||[],this.tripFilters)}),document.getElementById(`trpFilterTripVehicle`)?.addEventListener(`change`,e=>{this.tripFilters.vehicleId=e.target.value,this.dispatchHandler.render(this.state.dispatches||[],this.tripFilters)}),document.getElementById(`trpFilterTripDate`)?.addEventListener(`change`,e=>{this.tripFilters.date=e.target.value,this.dispatchHandler.render(this.state.dispatches||[],this.tripFilters)}),document.getElementById(`btnResetTripFilters`)?.addEventListener(`click`,()=>{this.tripFilters={search:``,status:`ALL`,vehicleId:`ALL`,date:``};let e=document.getElementById(`trpSearchDispatches`),t=document.getElementById(`trpFilterTripStatus`),n=document.getElementById(`trpFilterTripVehicle`),r=document.getElementById(`trpFilterTripDate`);e&&(e.value=``),t&&(t.value=`ALL`),n&&(n.value=`ALL`),r&&(r.value=``),this.dispatchHandler.render(this.state.dispatches||[],this.tripFilters)}),document.getElementById(`trpSearchVehicles`)?.addEventListener(`input`,e=>{this.vehicleFilters.search=e.target.value,this.vehicleHandler.render(this.state.vehicles||[],this.vehicleFilters)}),document.getElementById(`trpFilterVehicleStatus`)?.addEventListener(`change`,e=>{this.vehicleFilters.status=e.target.value,this.vehicleHandler.render(this.state.vehicles||[],this.vehicleFilters)}),document.getElementById(`trpSearchDrivers`)?.addEventListener(`input`,e=>{this.driverSearch=e.target.value,this.driverHandler.render(this.state.drivers||[],this.driverSearch)}),document.getElementById(`trpSearchHistory`)?.addEventListener(`input`,e=>{this.historyFilters.search=e.target.value,this.historyHandler.render(this.state,this.historyFilters)}),document.getElementById(`trpFilterHistoryVehicle`)?.addEventListener(`change`,e=>{this.historyFilters.vehicleId=e.target.value,this.historyHandler.render(this.state,this.historyFilters)}),document.getElementById(`btnResetHistoryFilters`)?.addEventListener(`click`,()=>{this.historyFilters={search:``,vehicleId:`ALL`};let e=document.getElementById(`trpSearchHistory`),t=document.getElementById(`trpFilterHistoryVehicle`);e&&(e.value=``),t&&(t.value=`ALL`),this.historyHandler.render(this.state,this.historyFilters)}),document.getElementById(`trpCurrentFleetStatusTbody`)?.addEventListener(`click`,e=>{if(e.target.closest(`button, [data-action]`))return;let t=e.target.closest(`tr[data-status-vehicle-id]`);if(!t)return;let n=String(t.getAttribute(`data-status-vehicle-id`)||``);if(!n)return;this.historyFilters.vehicleId=this.historyFilters.vehicleId===n?`ALL`:n;let r=document.getElementById(`trpFilterHistoryVehicle`);r&&(r.value=this.historyFilters.vehicleId),this.historyHandler.render(this.state,this.historyFilters)})}bindTableActions(){document.addEventListener(`click`,async e=>{let n=e.target.closest(`[data-action]`);if(!n||!this.root.contains(n)&&!n.closest(`#modalTrpViewVehicle`))return;let r=n.getAttribute(`data-action`),i=Number(n.getAttribute(`data-trip-id`)||0),a=Number(n.getAttribute(`data-vehicle-id`)||0),o=Number(n.getAttribute(`data-service-id`)||0);if(r===`view-vehicle`&&a){let e=(this.state.vehicles||[]).find(e=>Number(e.id)===a);e&&this.viewVehicleModal.open(e,this.state.dispatches||[],this.state.service_history||[],this.state.status_history||[])}else if(n.closest(`#modalTrpViewVehicle`)&&this.modals.closeModal(`modalTrpViewVehicle`),r===`open-service-modal`)this.modals.openAddServiceModal(a||null);else if(r===`filter-vehicle-history`&&a){this.historyFilters.vehicleId=String(a);let e=document.getElementById(`trpFilterHistoryVehicle`);e&&(e.value=String(a)),this.tabNavigationProcess.activateTab(`paneTrpMaintenance`),this.historyHandler.render(this.state,this.historyFilters)}else if(r===`toggle-maintenance`&&a){let e=n.getAttribute(`data-target-status`)||`Maintenance`,r=(this.state.vehicles||[]).find(e=>Number(e.id)===a),i=e===`Maintenance`;if(!await t.confirm({title:i?`Move Vehicle to Maintenance`:`Mark Vehicle Available`,message:i?`Put vehicle ${r?.register||``} under Maintenance? It will be paused from new dispatches and recorded in status history.`:`Mark vehicle ${r?.register||``} as Available for transport dispatches?`,confirmText:i?`Move to Maintenance`:`Mark Available`,type:i?`warning`:`primary`}))return;try{let t=await this.dataService.updateVehicleStatus(a,e);this.showToast(t?.message||`Vehicle status updated to ${e}.`),await this.refreshData()}catch(e){this.showToast(e?.message||`Failed to update vehicle status.`,`error`)}}else if(r===`delete-service`&&o){if(!await t.confirm({title:`Delete Service Record`,message:`Are you sure you want to delete this service history entry?`,confirmText:`Yes, Delete`,type:`danger`}))return;try{let e=await this.dataService.deleteServiceHistory(o);this.showToast(e?.message||`Service record deleted.`),await this.refreshData()}catch(e){this.showToast(e?.message||`Failed to delete service record.`,`error`)}}else if(r===`complete-trip`&&i){let e=(this.state.dispatches||[]).find(e=>Number(e.id)===i);e&&this.modals.openCompleteTripModal(e)}else if(r===`change-trip-driver`&&i){let e=(this.state.dispatches||[]).find(e=>Number(e.id)===i);e&&this.modals.openAssignDriverModal({mode:`trip`,trip:e})}else if(r===`delete-trip`&&i){let e=(this.state.dispatches||[]).find(e=>Number(e.id)===i);if(!await t.confirm({title:`Delete Transport Trip`,message:`Are you sure you want to delete ${e?.trip_code||`this transport trip`}?`,confirmText:`Yes, Delete`,type:`danger`}))return;try{let e=await this.dataService.deleteTrip(i);this.showToast(e?.message||`Transport trip deleted.`),await this.refreshData()}catch(e){this.showToast(e?.message||`Failed to delete trip.`,`error`)}}else if(r===`assign-vehicle-driver`&&a){let e=(this.state.vehicles||[]).find(e=>Number(e.id)===a);if(!e)return;if(e.status===`On Trip`||e.active_trip_id){this.showToast(`Cannot change driver while vehicle is On Trip.`,`warning`);return}this.modals.openAssignDriverModal({mode:`vehicle`,vehicle:e})}else if(r===`dispatch-this-vehicle`&&a)this.modals.openStartDispatchModal(a);else if(r===`edit-vehicle`&&a){let e=(this.state.vehicles||[]).find(e=>Number(e.id)===a);e&&this.modals.openVehicleModal(e)}else if(r===`delete-vehicle`&&a){let e=(this.state.vehicles||[]).find(e=>Number(e.id)===a);if(!await t.confirm({title:`Remove Vehicle`,message:`Remove vehicle ${e?.register||``} from the fleet?`,confirmText:`Remove Vehicle`,type:`danger`}))return;try{let e=await this.dataService.deleteVehicle(a);this.showToast(e?.message||`Vehicle removed.`),await this.refreshData()}catch(e){this.showToast(e?.message||`Failed to remove vehicle.`,`error`)}}})}showToast(e,t=`success`){let n=document.getElementById(`trpToast`),r=document.getElementById(`trpToastMsg`),i=document.getElementById(`trpToastIcon`);n&&r&&(r.textContent=e,i&&(t===`error`?(i.className=`fa-solid fa-circle-exclamation`,i.style.color=`#ef4444`):t===`warning`?(i.className=`fa-solid fa-triangle-exclamation`,i.style.color=`#f59e0b`):(i.className=`fa-solid fa-circle-check`,i.style.color=`#10b981`)),n.classList.add(`show`),clearTimeout(this._toastTimer),this._toastTimer=setTimeout(()=>{n.classList.remove(`show`)},3400))}};if(typeof window<`u`){window.TransportManager=y,window.AdminTransportManager=y;let e=()=>{let e=document.getElementById(`module-transport`);e&&e.dataset.transportBooted!==`1`&&(e.dataset.transportBooted=`1`,window.transportManager=new y)};document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,e):e(),document.addEventListener(`turbo:load`,e)}