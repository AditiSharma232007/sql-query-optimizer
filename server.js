const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const db = new sqlite3.Database("sample.db");

// ======================
// RUN QUERY
// ======================
function runQuery(query) {
    return new Promise((resolve, reject) => {
        const start = Date.now();

        db.all(query, [], (err, rows) => {
            if (err) return reject(err);

            const time = (Date.now() - start) / 1000;
            resolve({ rows, time });
        });
    });
}

// ======================
// QUERY PLAN
// ======================
function getQueryPlan(query) {
    return new Promise((resolve, reject) => {
        db.all(`EXPLAIN QUERY PLAN ${query}`, [], (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });
}

// ======================
// ANALYZE PLAN
// ======================
function analyzePlan(plan) {
    let insights = [];

    plan.forEach(row => {
        let detail = row.detail.toUpperCase();

        if (detail.includes("SCAN")) {
            insights.push("❌ Full table scan detected");
        }

        if (detail.includes("SEARCH")) {
            insights.push("✅ Indexed search detected");
        }

        if (detail.includes("USING INDEX")) {
            insights.push("🚀 Index is being used efficiently");
        }
    });

    return insights;
}

// ======================
// COMPLEXITY ESTIMATION
// ======================
function estimateComplexity(plan) {
    for (let row of plan) {
        let detail = row.detail.toUpperCase();

        if (detail.includes("SCAN")) return "O(n) → Full table scan";
        if (detail.includes("SEARCH")) return "O(log n) → Indexed search";
    }
    return "Unknown";
}

// ======================
// INTELLIGENT OPTIMIZER
// ======================
function optimizeQuery(query) {
    let optimized = query;
    let changes = [];
    let suggestions = [];

    const q = query.trim().toUpperCase();

    // Validate query type
    if (!["SELECT", "INSERT", "UPDATE", "DELETE"].some(type => q.startsWith(type))) {
        throw new Error("Only SELECT/INSERT/UPDATE/DELETE queries are supported");
    }

    // ========= SELECT =========
    if (q.startsWith("SELECT")) {

        // Safe SELECT *
       if (q.includes("SELECT *") && !q.includes("COUNT(")) {

    // Case 1: JOIN query
    if (q.includes("JOIN")) {
        optimized = query.replace("*", "u.id, u.name, o.amount");
        changes.push("Replaced SELECT * with specific columns (JOIN case)");
    }

    // Case 2: Only users table
    else if (q.includes("FROM USERS")) {
        optimized = query.replace("*", "id, name, age");
        changes.push("Replaced SELECT * with specific columns (users table)");
    }

    // Case 3: Only orders table
    else if (q.includes("FROM ORDERS")) {
        optimized = query.replace("*", "id, user_id, amount");
        changes.push("Replaced SELECT * with specific columns (orders table)");
    }

}   

        if (!q.includes("WHERE")) {
            suggestions.push("Consider adding WHERE clause to reduce scanned rows");
        }

        if (q.includes("WHERE")) {
            suggestions.push("Consider adding index on filtered columns");
        }

        if (q.includes("JOIN")) {
            suggestions.push("Ensure indexes exist on JOIN keys");
        }

        if (q.includes("ORDER BY")) {
            suggestions.push("Index ORDER BY columns for faster sorting");
        }
    }

    // ========= INSERT =========
    if (q.startsWith("INSERT")) {
        suggestions.push("Use batch inserts for better performance");
        suggestions.push("Wrap multiple inserts in transactions");
    }

    // ========= UPDATE =========
    if (q.startsWith("UPDATE")) {
        if (!q.includes("WHERE")) {
            suggestions.push("⚠️ UPDATE without WHERE affects entire table");
        } else {
            suggestions.push("Ensure indexed columns in WHERE clause");
        }
    }

    // ========= DELETE =========
    if (q.startsWith("DELETE")) {
        if (!q.includes("WHERE")) {
            suggestions.push("⚠️ DELETE without WHERE will remove all rows");
        } else {
            suggestions.push("Use indexed columns in WHERE for faster deletion");
        }
    }

    return { optimized, changes, suggestions };
}

// ======================
// API
// ======================
app.post("/analyze", async (req, res) => {
    try {
        const { query } = req.body;

        // Run original
        const original = await runQuery(query);

        // Plan
        const plan = await getQueryPlan(query);
        const insights = analyzePlan(plan);
        const complexityBefore = estimateComplexity(plan);

        // Optimize
        const { optimized, changes, suggestions } = optimizeQuery(query);

        // Run optimized safely
        let optimizedResult = original;
        let complexityAfter = complexityBefore;

        if (optimized !== query) {
            const optPlan = await getQueryPlan(optimized);
            optimizedResult = await runQuery(optimized);
            complexityAfter = estimateComplexity(optPlan);
        }

        res.json({
            originalTime: original.time,
            optimizedTime: optimizedResult.time,
            optimizedQuery: optimized,
            insights: [...insights, ...suggestions].join("<br>"),
            changes: changes.join("<br>"),
            complexity: `Before: ${complexityBefore} | After: ${complexityAfter}`
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(3000, () => console.log("Server running on port 3000"));