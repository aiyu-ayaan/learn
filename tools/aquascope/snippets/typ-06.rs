fn main() {
    let numbers = vec![4, 8];
    let found: Option<&i32> = numbers.get(1);
    let missing: Option<&i32> = numbers.get(9);
    println!("{found:?} {missing:?}");
}
