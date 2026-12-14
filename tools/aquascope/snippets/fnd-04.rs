fn square(n: i32) -> i32 {
    let result = n * n;
    result
}

fn main() {
    let side = 4;
    let area = square(side);
    println!("{area}");
}
