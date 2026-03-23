async function analyzeQuery() {
    const query = document.getElementById("queryInput").value;

    const response = await fetch("http://localhost:3000/analyze", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ query })
    });

    const data = await response.json();
    console.log(data);   // 👈 ADD THIS LINE

    document.getElementById("result").innerHTML = `
        <div class="card">
            <h3> Execution Time</h3>
            <p>Original: ${data.originalTime}</p>
            <p>Optimized: ${data.optimizedTime}</p>
        </div>

        <div class="card">
            <h3> Insights</h3>
            <p>${data.insights}</p>
        </div>

        <div class="card">
            <h3> Optimized Query</h3>
            <pre>${data.optimizedQuery}</pre>
        </div>

        <div class="card">
            <h3> Changes</h3>
            <p>${data.changes}</p>
        </div>
    `;
}