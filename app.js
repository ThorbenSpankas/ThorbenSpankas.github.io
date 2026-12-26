// Rinkeby instance of contract
const contractAddress = "0x7E9bA7B44902Fc33f9198fD583315587EFC57877"

// Function selectors for the methods this page actually calls.
const SELECTORS = {
    placeBet: "0xa4e50934", // placeBet(uint256,uint256,int256)
    takeBet: "0x03b5d494",
    betAmountCounter: "0x4ece451e",
    getCurrentPrice: "0xeb91d37e",
    getPriceGuess: "0xc7e12aa8",
    getBetAmount: "0xfde41e29",
    getCounterBetAmount: "0xf6e7badb",
    resolveBet: "0x8fced626",
}

console.log("Page loaded as expected.")

function getProvider() {
    if (typeof window.ethereum === "undefined") {
        throw new Error("No wallet available")
    }
    return window.ethereum
}

function pad32(hex) {
    return hex.replace(/^0x/i, "").padStart(64, "0")
}

function encodeUint256(value) {
    const n = BigInt(value)
    if (n < 0n) {
        throw new Error("uint256 cannot be negative")
    }
    return pad32(n.toString(16))
}

function encodeInt256(value) {
    let n = BigInt(value)
    if (n < 0n) {
        n = (1n << 256n) + n
    }
    return pad32(n.toString(16))
}

function decodeUint256(data) {
    const hex = String(data || "0x").replace(/^0x/i, "") || "0"
    return BigInt("0x" + hex.slice(0, 64))
}

function decodeInt256(data) {
    let n = decodeUint256(data)
    if (n >= (1n << 255n)) {
        n -= (1n << 256n)
    }
    return n
}

function toHexQuantity(value) {
    return "0x" + BigInt(value || 0).toString(16)
}

function encodeCall(selector, encodedArgs) {
    return selector + (encodedArgs || "")
}

async function getAccount() {
    const provider = getProvider()
    if (provider.selectedAddress) {
        return provider.selectedAddress
    }
    const accounts = await provider.request({ method: "eth_accounts" })
    if (!accounts || !accounts[0]) {
        throw new Error("Connect MetaMask first")
    }
    return accounts[0]
}

async function ethCall(data) {
    return getProvider().request({
        method: "eth_call",
        params: [{ to: contractAddress, data: data }, "latest"],
    })
}

async function ethSend(data, value) {
    const from = await getAccount()
    return getProvider().request({
        method: "eth_sendTransaction",
        params: [{
            from: from,
            to: contractAddress,
            data: data,
            value: toHexQuantity(value),
        }],
    })
}

function showError(elementId, error) {
    const message = error && error.message ? error.message : String(error)
    console.error(message)
    const el = document.getElementById(elementId)
    if (el) {
        el.innerHTML = message
    }
}

window.addEventListener("load", function () {
    if (typeof window.ethereum !== "undefined") {
        const mmDetected = document.getElementById("mm-detected")
        mmDetected.innerHTML = "MetaMask has been detected!"
    } else {
        console.log("No wallet available!")
        window.alert("You need to install MetaMask or another wallet")
    }

    const mmEnable = document.getElementById("mm-connect")
    mmEnable.onclick = async () => {
        try {
            const accounts = await ethereum.request({ method: "eth_requestAccounts" })
            const account = (accounts && accounts[0]) || ethereum.selectedAddress
            const mmCurrentAccount = document.getElementById("mm-current-account")
            mmCurrentAccount.innerHTML = "Here's your current account: " + account
        } catch (error) {
            showError("mm-current-account", error)
        }
    }
})

const ssSubmit = document.getElementById("ss-input-button")
ssSubmit.onclick = async () => {
    const BetAmountValue = document.getElementById("BetAmount-input-box").value
    console.log(BetAmountValue)
    const CounterBetAmountValue = document.getElementById("CounterBetAmount-input-box").value
    console.log(CounterBetAmountValue)
    const PriceGuessValue = document.getElementById("PriceGuess-input-box").value
    console.log(PriceGuessValue)

    try {
        const data = encodeCall(
            SELECTORS.placeBet,
            encodeUint256(BetAmountValue) + encodeUint256(CounterBetAmountValue) + encodeInt256(PriceGuessValue)
        )
        const txHash = await ethSend(data, BetAmountValue)
        console.log(txHash)

        const txHashEl = document.getElementById("tx-hash")
        txHashEl.innerHTML = txHash

        const ssDisplayValue = document.getElementById("ss-display-value")
        ssDisplayValue.innerHTML = "we have an active Bet waiting"
    } catch (error) {
        showError("ss-display-value", error)
    }
}

const ssGetValue = document.getElementById("ss-get-value")
ssGetValue.onclick = async () => {
    console.log("Button has been clicked")
    try {
        const counterBetAmount = decodeUint256(await ethCall(SELECTORS.betAmountCounter))
        console.log(counterBetAmount.toString())
        await ethSend(SELECTORS.takeBet, counterBetAmount)

        const ssDisplayValue = document.getElementById("ss-display-value")
        ssDisplayValue.innerHTML = "Bet has been taken"
    } catch (error) {
        showError("ss-display-value", error)
    }
}

const ss2GetValue = document.getElementById("ss2-get-value")
ss2GetValue.onclick = async () => {
    console.log("Button has been clicked")
    try {
        const tokens = decodeInt256(await ethCall(SELECTORS.getCurrentPrice))
        console.log(tokens.toString())

        const ss2DisplayValue = document.getElementById("ss2-display-value")
        ss2DisplayValue.innerHTML = Number(tokens) / 100000000
    } catch (error) {
        showError("ss2-display-value", error)
    }
}

const ss3GetValue = document.getElementById("ss3-get-value")
ss3GetValue.onclick = async () => {
    console.log("Button has been clicked")
    try {
        const priceGuess = decodeInt256(await ethCall(SELECTORS.getPriceGuess))
        console.log(priceGuess.toString())

        const ss3DisplayValue = document.getElementById("ss3-display-value")
        ss3DisplayValue.innerHTML = Number(priceGuess) / 10000000

        const BetAmount = decodeUint256(await ethCall(SELECTORS.getBetAmount))
        console.log(BetAmount.toString())

        const ss3_2DisplayValue = document.getElementById("ss3_2-display-value")
        ss3_2DisplayValue.innerHTML = BetAmount.toString()

        const CounterBetAmount = decodeUint256(await ethCall(SELECTORS.getCounterBetAmount))
        console.log(CounterBetAmount.toString())

        const ss3_3DisplayValue = document.getElementById("ss3_3-display-value")
        ss3_3DisplayValue.innerHTML = CounterBetAmount.toString()
    } catch (error) {
        showError("ss3-display-value", error)
    }
}

const ss4GetValue = document.getElementById("ss4-get-value")
ss4GetValue.onclick = async () => {
    console.log("Button has been clicked")
    try {
        const resolveBet = await ethSend(SELECTORS.resolveBet, 0)
        console.log(resolveBet)

        const ss4DisplayValue = document.getElementById("ss4-display-value")
        ss4DisplayValue.innerHTML = "Winner received the money"
    } catch (error) {
        showError("ss4-display-value", error)
    }
}
