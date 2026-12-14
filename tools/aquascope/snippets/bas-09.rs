fn main() {
    let mut days = [31, 28, 31];
    days[1] = 29;
    let total = days[0] + days[1] + days[2];
    println!("{total}");
}
