// KYC Verification Module
const JansevaKyc = {
    show: function() {
        const pending = JansevaData.users.filter(u => u.kyc === 'Pending');
        let cards = '';

        pending.forEach(u => {
            const docsList = u.docs.map(d => `<span class="badge" style="margin:2px;">${d}</span>`).join(' ');
            cards += `
                <div class="section-card" style="margin-bottom:20px;">
                    <h4>${u.name} (${u.id})</h4>
                    <p>Mobile: ${u.mobile} | Aadhaar: ${u.aadhaar}</p>
                    <div><strong>Documents (${u.docs.length}):</strong> ${docsList}</div>
                    <div style="margin:10px 0;">
                        <img src='https://via.placeholder.com/80?text=Face' style='border-radius:50%'/>
                    </div>
                    <div>
                        <button class="btn-sm btn-gold" onclick="JansevaKyc.updateKyc('${u.id}','Verified')">Approve KYC</button>
                        <button class="btn-sm" onclick="JansevaKyc.updateKyc('${u.id}','Rejected')">Reject</button>
                        <button class="btn-sm btn-outline" onclick="JansevaKyc.openRemarks()">Remarks</button>
                    </div>
                </div>
            `;
        });

        const html = `
            <div class="section-card">
                <h3>KYC Verification (Pending: ${pending.length})</h3>
                ${cards || 'No pending KYC'}
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;
    },

    updateKyc: function(id, status) {
        const u = JansevaData.users.find(x => x.id === id);
        if (u) {
            u.kyc = status;
            alert(`KYC ${status} for ${u.name}`);
            this.show();
        }
    },

    openRemarks: function() {
        document.getElementById('modalTitle').innerText = 'Add Remarks';
        document.getElementById('modalBody').innerHTML = '<textarea rows="3" style="width:100%; padding:10px; border-radius:16px;" placeholder="Enter remarks..."></textarea>';
        document.getElementById('modalActions').innerHTML = `
            <button class="btn-sm" onclick="JansevaUtils.closeModal()">Cancel</button>
            <button class="btn-sm btn-gold" onclick="JansevaUtils.closeModal()">Save</button>
        `;
        document.getElementById('genericModal').style.display = 'flex';
    }
};