
let history = [];

function rollDice() {
    const DiceInput = document.getElementById("DiceInput").value;
    const DiceResult = document.getElementById("DiceResult");
    const DiceImage = document.getElementById("DiceImage");

    DiceResult.textContent = "Rolling... 🎲🎲🎲";
    DiceImage.innerHTML = "";

    const values = [];
    const images = [];


    for (let i = 0; i < DiceInput; i++) {
        const value = Math.floor(Math.random() * 6) + 1;
        values.push(value);
        images.push(`<img src="Dice_Images/dice-${value}.svg" alt = "Dice-${value}">`)
    }


    setTimeout(() => {
        DiceResult.textContent = `Dice Value : ${values.join(' - ')}`;
        DiceImage.innerHTML = images.join(" ");
    }, 1500)

    history.push(values)

}

    function showHistory(){

        const DiceHistory =  document.getElementById("DiceHistory");
        DiceHistory.innerHTML = "History <br>";

        history.forEach((roll, index)  => {

            DiceHistory.innerHTML +=

            `
            <div class="historyItem">
            Roll ${index+1}: ${roll.join(" - ")}
            </div>
            `;
        });
        


    }