// Slot Booking Module
const JansevaSlots = {
    show: function() {
        const html = `
            <div class="section-card">
                <h3>Slot Booking</h3>
                <table>
                    <tr>
                        <th>Name</th>
                        <th>Aadhaar</th>
                        <th>Service</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                    </tr>
                    <tr>
                        <td>Ramesh Kumar</td>
                        <td>****1212</td>
                        <td>Water</td>
                        <td>05-04-2026</td>
                        <td>10:30</td>
                        <td>Confirmed</td>
                    </tr>
                    <tr>
                        <td>Sunita Devi</td>
                        <td>****3412</td>
                        <td>Gas</td>
                        <td>05-04-2026</td>
                        <td>11:45</td>
                        <td>Waiting</td>
                    </tr>
                </table>
                <p style="margin-top:15px;">Waiting list: 2 | Available slots: 15</p>
            </div>
        `;

        document.getElementById('contentArea').innerHTML = html;
    }
};