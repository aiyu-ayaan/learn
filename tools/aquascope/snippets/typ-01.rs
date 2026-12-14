struct Book {
    title: String,
    pages: u32,
}

fn main() {
    let mut book = Book { title: String::from("Dune"), pages: 412 };
    book.pages += 1;
    println!("{} {}", book.title, book.pages);
}
