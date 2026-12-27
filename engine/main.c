#include <stdio.h>
#include <ViennaRNA/fold_compound.h>
#include <ViennaRNA/params/io.h>
#include <ViennaRNA/mfe/global.h>
#include <ViennaRNA/partfunc/global.h>
#include <ViennaRNA/structures/centroid.h>
#include <ViennaRNA/structures/problist.h>
#include <ViennaRNA/subopt/zuker.h>
#include <ViennaRNA/eval/structures.h>
#include <ViennaRNA/subopt/wuchty.h>
#include <stdlib.h>

// A WASI instance handles one request. Abort on overflow, never return a partial list.
static void emit(const char *db, float energy, void *data){
 if(!db)return;
 if(++*(int *)data>200)exit(42);
 printf(",{\"db\":\"%s\",\"e\":%.2f,\"kind\":\"Suboptimal\"}",db,energy);
}
int main(){
 char seq[301],db[301]; int dna; double temp,salt;
 if(scanf("%300s %d %lf %lf",seq,&dna,&temp,&salt)!=4)return 1;
 int delta=-1;
 if(scanf("%d",&delta)==1 && (delta<0 || delta>200))return 3;
 if(!(dna?vrna_params_load_DNA_Mathews2004():vrna_params_load_RNA_Turner2004()))return 2;
 vrna_md_t md;vrna_md_set_default(&md);md.temperature=temp;md.salt=salt;
 vrna_fold_compound_t *f=vrna_fold_compound(seq,&md,VRNA_OPTION_DEFAULT);
 double e=vrna_mfe(f,db);
 vrna_exp_params_rescale(f,&e);
 double ensemble=vrna_pf(f,NULL),dist;
 char *c=vrna_centroid(f,&dist);
 printf("{\"ensemble\":%.8g,\"pairs\":{",ensemble);
 vrna_ep_t *p=vrna_plist_from_probs(f,0.000001);
 for(int i=0;p[i].i;i++)printf("%s\"%d-%d\":%.7g",i?",":"",p[i].i-1,p[i].j-1,p[i].p);
 printf("},\"structures\":[{\"db\":\"%s\",\"e\":%.2f,\"kind\":\"MFE\"},{\"db\":\"%s\",\"e\":%.2f,\"kind\":\"Centroid\"}",db,e,c,vrna_eval_structure(f,c));
 if(delta>=0){
   // Keep the original MFE and PF compound untouched.
   md.uniq_ML=1;
   vrna_fold_compound_t *band=vrna_fold_compound(seq,&md,VRNA_OPTION_MFE);
   if(!band)return 4;
   int count=0;
   vrna_subopt_cb(band,delta,emit,&count);
   if(!count)return 5;
 }else{
 vrna_subopt_solution_t *a=vrna_subopt_zuker(f);
 for(int i=0;a && a[i].structure;i++)printf(",{\"db\":\"%s\",\"e\":%.2f,\"kind\":\"Suboptimal\"}",a[i].structure,vrna_eval_structure(f,a[i].structure));
 }
 puts("]}");
}
