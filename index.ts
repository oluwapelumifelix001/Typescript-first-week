// let school:string,
//     school = "Sqi";

let School: string = "Sqi"
const sum = (a: number, b: number) => {
    return a + b;
}
const answer = sum(4,5)
console.log(answer)

// Array of String

let allStudents:(string|number|boolean|(string|number)[])[] = ['sola','fola','Kola',9,true,[9,"oba"]]

interface Student {
    name : string,
    age: number,
    class:string,
    dob?: string,
}
let okoro:Student = {
    name :'bola',
    age:98,
    class: "SE",
    dob : "01-10-2025"
}

class Car {
    public make: string;
    private engineStatus: boolean = false;

    constructor(make: string) {
        this.make = make;
    }

    public startEngine(): void {
        this.engineStatus = true;
        console.log(`${this.make} engine started.`);
    }
}

const myCar = new Car("Toyota");
myCar.startEngine(); // Works
// myCar.engineStatus; // Error: Property 'engineStatus' is private



let id: string | number;

id = 101;      // Valid
id = "A-101";  // Also valid




enum TrafficLight {
    Red,
    Yellow,
    Green
}

function getAction(light: TrafficLight): string {
    switch (light) {
        case TrafficLight.Red:
            return "Stop";
        case TrafficLight.Yellow:
            return "Slow down";
        case TrafficLight.Green:
            return "Go";
        default:
            return "Unknown state";
    }
}

console.log(getAction(TrafficLight.Red)); // "Stop"