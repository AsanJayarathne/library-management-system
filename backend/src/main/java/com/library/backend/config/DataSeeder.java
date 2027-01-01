package com.library.backend.config;

import com.library.backend.entity.*;
import com.library.backend.entity.enums.CopyStatus;
import com.library.backend.entity.enums.Role;
import com.library.backend.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CategoryRepository categoryRepository;
    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.admin.username:admin}")
    private String adminUsername;

    @Value("${app.seed.admin.password:}")
    private String adminPassword;

    @Value("${app.seed.admin.email:librarian@uwu.ac.lk}")
    private String adminEmail;

    @Value("${app.seed.sample-data:false}")
    private boolean seedSampleData;

    @Value("${app.seed.student.password:}")
    private String sampleStudentPassword;

    public DataSeeder(
            UserRepository userRepository,
            StudentRepository studentRepository,
            CategoryRepository categoryRepository,
            BookRepository bookRepository,
            BookCopyRepository bookCopyRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.categoryRepository = categoryRepository;
        this.bookRepository = bookRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedAdmin();
        seedSampleLibraryData();
    }

    private void seedAdmin() {
        if (userRepository.existsByRole(Role.LIBRARIAN)) {
            return;
        }
        if (adminPassword == null || adminPassword.isBlank()) {
            throw new IllegalStateException(
                    "SPRING_SECURITY_USER_PASSWORD must be set in .env to create the initial librarian account");
        }
        User admin = new User();
        admin.setUsername(adminUsername);
        admin.setEmail(adminEmail);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.LIBRARIAN);
        admin.setIsActive(true);
        admin.setMustChangePassword(false);
        userRepository.save(admin);
    }

    private void seedSampleLibraryData() {
        if (!seedSampleData) {
            return;
        }
        if (categoryRepository.count() == 0 && bookRepository.count() == 0) {
            Category cs = createCategory("Computer Science", "Algorithms, software engineering, and programming");
            Category math = createCategory("Mathematics", "Calculus, linear algebra, and discrete mathematics");
            Category science = createCategory("Physics & Science", "Core natural sciences and engineering physics");

            Book cleanCode = createBook("Clean Code", "Robert C. Martin", "9780132350884", "Prentice Hall", 2008, cs);
            Book algorithms = createBook("Introduction to Algorithms", "Thomas H. Cormen", "9780262046305", "MIT Press", 2022, cs);
            Book linearAlg = createBook("Linear Algebra Done Right", "Sheldon Axler", "9783031410253", "Springer", 2024, math);
            Book physics = createBook("University Physics", "Hugh D. Young", "9780135159552", "Pearson", 2019, science);

            createCopies(cleanCode, 3);
            createCopies(algorithms, 2);
            createCopies(linearAlg, 2);
            createCopies(physics, 2);
        }

        if (studentRepository.count() == 0 && !userRepository.existsByUsername("student")) {
            if (sampleStudentPassword == null || sampleStudentPassword.isBlank()) {
                log.warn("Skipping sample student seed: SAMPLE_STUDENT_PASSWORD is not set in .env");
                return;
            }
            User studentUser = new User();
            studentUser.setUsername("student");
            studentUser.setEmail("cst21001@std.uwu.ac.lk");
            studentUser.setPassword(passwordEncoder.encode(sampleStudentPassword));
            studentUser.setRole(Role.STUDENT);
            studentUser.setIsActive(true);
            studentUser.setMustChangePassword(false);
            User savedUser = userRepository.save(studentUser);

            Student student = new Student();
            student.setUser(savedUser);
            student.setStudentId("UWU/CST/21/001");
            student.setFullName("Nimali Perera");
            student.setDepartment("Computer Science");
            student.setPhone("0771234567");
            studentRepository.save(student);
        }
    }

    private Category createCategory(String name, String description) {
        Category c = new Category();
        c.setName(name);
        c.setDescription(description);
        return categoryRepository.save(c);
    }

    private Book createBook(String title, String author, String isbn, String publisher, int year, Category category) {
        Book b = new Book();
        b.setTitle(title);
        b.setAuthor(author);
        b.setIsbn(isbn);
        b.setPublisher(publisher);
        b.setPublishedYear(year);
        b.setCategory(category);
        return bookRepository.save(b);
    }

    private void createCopies(Book book, int count) {
        for (int i = 1; i <= count; i++) {
            BookCopy copy = new BookCopy();
            copy.setBook(book);
            copy.setAccessionNumber(String.format("BK%04d-%03d", book.getId(), i));
            copy.setStatus(CopyStatus.AVAILABLE);
            bookCopyRepository.save(copy);
        }
    }
}
