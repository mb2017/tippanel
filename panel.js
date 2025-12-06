(function () {
    if (document.getElementById("tipPanel")) {
        alert("Tip Panel already open");
        return;
    }

    const access_token = JSON.parse(localStorage.getItem("settings")).user.token;
    const apiURL = "https://www.bitsler.com/";
    const config = {
        "accept": "application/json, text/plain, */*",
        "content-type": "application/x-www-form-urlencoded"
    };

    const panel = document.createElement("div");
    panel.id = "tipPanel";
    panel.style = `
        position: fixed;
        top: 20px;
        right: 20px;
        width: 350px;
        height: 560px;
        background:#111;
        color:#fff;
        padding:15px;
        border-radius:12px;
        z-index:999999999;
        font-family:Arial;
        box-shadow:0 0 20px #000;
    `;

    panel.innerHTML = `
        <h2 style="margin-top:0;">💸 Bitsler Tip Sender</h2>

        <label>Usernames (Excel column):</label><br>
        <textarea id="tp_users" style="width:100%;height:120px;"></textarea><br><br>

        <label>Tip Amount (same for all):</label>
        <input id="tp_amount" type="number" style="width:100%;padding:5px;"><br><br>

        <label>Enter 2FA:</label>
        <input id="tp_2fa" type="text" style="width:100%;padding:5px;"><br><br>

        <button id="tp_send" style="width:100%;padding:10px;background:#4CAF50;color:white;border:none;font-size:16px;border-radius:8px;">
            Send Tips
        </button>

        <div id="tp_log" style="margin-top:15px;height:150px;overflow:auto;background:#000;padding:8px;border-radius:6px;font-size:13px;"></div>
    `;

    document.body.appendChild(panel);

    function log(msg) {
        document.getElementById("tp_log").innerHTML += msg + "<br>";
    }

    function queryFetch(body, ref) {
        return fetch(apiURL + "api/send-tip", {
            headers: config,
            referrer: apiURL + ref,
            body: "access_token=" + access_token + "&" + body,
            method: "POST",
            credentials: "include"
        }).then(r => r.json());
    }

    document.getElementById("tp_send").onclick = async function () {
        const raw = document.getElementById("tp_users").value.trim();
        const amount = document.getElementById("tp_amount").value;
        const twofa = document.getElementById("tp_2fa").value;

        if (!raw || !amount || !twofa) return alert("Fill all fields");

        const users = raw.split("\n").map(u => u.trim()).filter(u => u.length > 0);

        log("<b>⏳ Sending tips...</b>");

        for (let u of users) {
            log(`Sending to ${u}...`);
            let res = await queryFetch(`username=${u}&currency=usdt&amount=${amount}&two_factor=${twofa}`, "tip/" + u);
            log(`➡ ${u}: ${JSON.stringify(res)}`);
            await new Promise(r => setTimeout(r, 1500));
        }

        log("<b>✅ Finished!</b>");
    };
})();
