// Certificates Module
const JansevaCertificates = {
    show: function() {
        const services = ['EWS', 'Domicile', 'Income', 'Birth', 'Death'];
        let cards = '';

        services.forEach(s => {
            cards += `
                <div class="stat-card" style="margin:10px 0;">
                    ${s} 
                    <span class="badge">COMING SOON – Under Government Integration</span>
                </div>
            `;
        });

        const html = `
            <div class="section-card">
                <h3>Certificate Applications</h3>
                ${cards}
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;
    }
};