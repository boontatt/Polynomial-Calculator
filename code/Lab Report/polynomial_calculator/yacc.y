%{
    #include <stdio.h>
    #include <stdlib.h>
    #include <string.h>
    #include <math.h>
    #define POLY_TERM 100
    #define VAR_MAX 50
    void errorMessage(char* err_msg);
    void yyerror();
    int yylex();
    int var_count = 0;
    typedef struct polynom Polynom;
    Polynom* vars[VAR_MAX];
%}

%code requires
{
    #define POLY_TERM 100
    #define VAR_MAX 50
    typedef struct polynom
    {
        float coefs_[POLY_TERM];
        char var_name_;
    }Polynom;
    Polynom convertDegreePolynom(Polynom pol, int num);
    Polynom mulPolynoms(Polynom first, Polynom second);
    Polynom divPolynoms(Polynom first, Polynom second);
    Polynom addPolynoms(Polynom first, Polynom second);
    Polynom subPolynoms(Polynom first, Polynom second);
    Polynom invPolynom(Polynom pol);
    Polynom createPolynomConstant(float num);
    Polynom createPolynomial(char c);
    void savePolynom(Polynom pol);
    void saveOutput(Polynom pol);
    Polynom integratePolynom(Polynom pol);
    Polynom diffPolynomial(Polynom pol);
    float evaluatePolynomial(Polynom pol, float x);
    Polynom findRoot(Polynom pol, Polynom l, Polynom u);
}

%union
{
    Polynom pol;
    int num;
    float f;
    char c;
}

%locations

%token polynomial number end diff integrate floatnum root
%type <c> polynomial
%type <num> number
%type <f> floatnum
%type <pol> START EXPR POL SINGLE_POL_TERM

%left '-' '+'
%left '*' '/'
%left '^'
%left UMINUS

%start START

%%
START: EXPR { saveOutput($1); }

EXPR: root POL ',' POL ',' POL end { $$ = findRoot($2, $4, $6); }
    | diff POL end { $$ = diffPolynomial($2); }
    | integrate POL end { $$ = integratePolynom($2); }
    | POL end { savePolynom($1); }
    | error { errorMessage("Error (Please check EXPR: error)"); }
    


POL : SINGLE_POL_TERM 
    | '(' POL ')' { $$ = $2; }
    | POL '+' POL { $$ = addPolynoms($1, $3); }
    | POL '-' POL { $$ = subPolynoms($1, $3); }
    | POL '*' POL { $$ = mulPolynoms($1, $3); }
    | POL '/' POL { errorMessage("Encounter Division! AUTO SHUTDOWN!"); }
    | POL '^' number { $$ = convertDegreePolynom($1, $3); }
    | '-' POL %prec UMINUS  { $$ = invPolynom($2); }
    | error_operator {}
    ;

error_operator: '+' { errorMessage(" Standalone operator is invalid."); }
              | '-' { errorMessage(" Standalone operator is invalid."); }
              | '*' { errorMessage(" Standalone operator is invalid."); }
              | '/' { errorMessage(" Standalone operator is invalid."); }
              | '^' { errorMessage(" Standalone operator is invalid."); }
              ;

SINGLE_POL_TERM: number { $$ = createPolynomConstant($1); }
            | floatnum { $$ = createPolynomConstant($1); }
            | polynomial { $$ = createPolynomial($1); } 

%%

Polynom convertDegreePolynom(Polynom pol, int num){
    if (num >= POLY_TERM) { errorMessage("Max degree reached!"); }
    Polynom* res = (Polynom*)calloc(1, sizeof(Polynom));
	memcpy(res->coefs_, pol.coefs_, POLY_TERM * sizeof(int));
	for (int i = 1; i < num; i++)
		*res = mulPolynoms(*res, pol);
	return *res;
}

Polynom mulPolynoms(Polynom first, Polynom second){
    Polynom* pol = (Polynom*)calloc(1, sizeof(Polynom));
    for (int i = 0; i < POLY_TERM; i++){
        if (first.coefs_[i] == 0){ continue; } 
        for (int j = 0; j < POLY_TERM; j++){
            if (second.coefs_[j] == 0){ continue; } 
            if (i+j >= POLY_TERM) { errorMessage("After multiplication, max degree reached!"); }
            pol->coefs_[i+j] += first.coefs_[i]*second.coefs_[j];
        }
    }
    return *pol;
}

Polynom addPolynoms(Polynom first, Polynom second){
    for (int i = 0; i < POLY_TERM; i++)
		first.coefs_[i] += second.coefs_[i];
	return first;
}

Polynom subPolynoms(Polynom first, Polynom second){
    for (int i = 0; i < POLY_TERM; i++)
		first.coefs_[i] -= second.coefs_[i];
	return first;
}

Polynom invPolynom(Polynom pol){
    for (int i = 0; i < POLY_TERM; i++)
		pol.coefs_[i] *= -1;
	return pol;
}

Polynom createPolynomConstant(float num){
    Polynom* pol = (Polynom*)calloc(1, sizeof(Polynom));
    pol->coefs_[0] = num;
    return* pol;
}

Polynom createPolynomial(char c){
    Polynom* pol = (Polynom*)calloc(1, sizeof(Polynom));
    pol->coefs_[1] = 1;
    return* pol;
}

void savePolynom(Polynom pol){
    if (var_count >= VAR_MAX) { printf("Maximum number of variables reached! Unexpected behaviour might occur!\n"); }
    int i = var_count % VAR_MAX;
    vars[i] = (Polynom*)calloc(1, sizeof(Polynom));
    for (int k = 0; k < POLY_TERM; k++){
        vars[i]->coefs_[k] = pol.coefs_[k];
    }
    vars[i]->var_name_ = var_count;
    var_count++;
}

float evaluatePolynomial(Polynom pol, float x) {
    float result = 0.0;
    for (int i = 0; i < POLY_TERM; i++) {
        result += pol.coefs_[i] * pow(x, i);
    }
    return result;
}

Polynom findRoot(Polynom pol, Polynom l, Polynom u) {
    float tolerance = 1e-6;
    float mid, mid_value;

    float lower = l.coefs_[0];
    float upper = u.coefs_[0];

    // Check if f(lower) or f(upper) is already a root
    if (fabs(evaluatePolynomial(pol, lower)) < tolerance) {
        printf("\n%f", lower);
        return pol;
    }
    if (fabs(evaluatePolynomial(pol, upper)) < tolerance) {
        printf("\n%f", lower);
        return pol;
    }

    // Check for bracketing condition
    if (evaluatePolynomial(pol, lower) * evaluatePolynomial(pol, upper) > 0) {
        printf("\nError");
        return pol;
    }

    // Bisection Method
    while ((upper - lower) > tolerance) {
        mid = (lower + upper) / 2.0;
        mid_value = evaluatePolynomial(pol, mid);

        if (fabs(mid_value) < tolerance) { // Found a root
            printf("\n%f", mid);
            return pol;
        }

        // Narrow the range
        if (evaluatePolynomial(pol, lower) * mid_value < 0) {
            upper = mid;
        } else {
            lower = mid;
        }
    }
    float temp = (lower + upper) / 2.0;
    printf("\n%f", temp);
    return pol;
}


void saveOutput(Polynom pol){
    printf("\n%.2f + ", pol.coefs_[0]);
    for (int i = 1; i < POLY_TERM; i++){
        if (pol.coefs_[i] == 0) { continue; }
        printf("%.2f*x^%d + ", pol.coefs_[i], i);
    }
}

Polynom integratePolynom(Polynom pol) {
    if (pol.coefs_[POLY_TERM-1] != 0) {errorMessage("After integration, max degree reached!");}
    Polynom *integrated_p = (Polynom*)calloc(1, sizeof(Polynom));

    for (int i = 1; i < POLY_TERM; i++) {
        integrated_p->coefs_[i] = pol.coefs_[i-1];
        integrated_p->coefs_[i] /= i;
    }
    integrated_p->coefs_[0] = 0;

    return *integrated_p;
}

Polynom diffPolynomial(Polynom pol) {
    Polynom *diff_p = (Polynom*)calloc(1, sizeof(Polynom));

    for (int i = 0; i < POLY_TERM - 1; i++) {
        diff_p->coefs_[i] = (i+1)*pol.coefs_[i+1];
    }

    return *diff_p;
}

void yyerror(const char *s) {
    errorMessage("Syntax error! Invalid Input!");
}


int main() {
    printf("Enter an arithmetic expression: ");
    yyparse();
    return 0;
}