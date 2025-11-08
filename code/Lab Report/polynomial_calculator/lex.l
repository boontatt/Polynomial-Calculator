%{
    #include <stdio.h>
    #include "y.tab.h"
    void errorMessage(char* err_msg);
%}

FLOAT [0-9]+\.[0-9]+
NUMBER [0-9]+
OPERATIONS [+|*|/|^|(|)]
PARAMETER [,]

%%

{FLOAT}		    { yylval.f = atof(yytext); return floatnum; }

{NUMBER}		    { yylval.num = atoi(yytext); return number; }

{OPERATIONS}	   	return *yytext;

"-"                 return *yytext;

{PARAMETER}         { return *yytext; } 

[ \t\r]+           ;

"diff"               { return diff; }

"integrate"          { return integrate; }

"root"               { return root; }
 
"xx+"               { errorMessage("Input error! Please try another input!"); return *yytext; }

"x"                 { yylval.c = *yytext; return polynomial; }

"\n"			    { return end; }

.                   { errorMessage("Input error! Please try another input!"); return *yytext; }

%%

int yywrap() {
    return 1;
}

void errorMessage(char* err_msg){
    printf("\nError: %s", err_msg); 
    exit(-1);
}