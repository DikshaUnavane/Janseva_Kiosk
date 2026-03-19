// Complaints Module
const JansevaComplaints = {
    show: function() {
        let rows = '';
        JansevaData.complaints.forEach(c => {
            rows += `
                <tr>
                    <td>${c.id}</td>
                    <td>${c.category}</td>
                    <td><span class="badge-priority">${c.priority}</span></td>
                    <td>${c.area}</td>
                    <td>${c.status}</td>
                </tr>
            `;
        });

        const html = `
            <div class="section-card">
                <h3>Complaint Intelligence</h3>
                <table>
                    <tr>
                        <th>ID</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Area</th>
                        <th>Status</th>
                    </tr>
                    ${rows}
                </table>
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;
    }
};